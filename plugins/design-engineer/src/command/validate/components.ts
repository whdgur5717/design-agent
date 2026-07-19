import { existsSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative } from "node:path";
import * as v from "valibot";
import { readFrontmatter } from "../../io/frontmatter.js";
import {
  resolveDesignSystemPaths,
  resolveProjectPath,
} from "../../io/paths.js";
import { componentSchema } from "../../schema/component.js";
import type { DesignSystemConfig } from "../../schema/config.js";
import { inspectComponentCss } from "./component-css.js";

const REQUIRED_HEADINGS = [
  "Overview",
  "Anatomy",
  "Behavior",
  "Accessibility",
  "Verification",
];

type Finding = {
  severity: "error";
  message: string;
  path: string;
  source?: string;
};

type InspectionContext = {
  root: string;
  design: string;
  config: DesignSystemConfig;
  findings: Finding[];
};

export function inspectComponents(rootInput: string, config: DesignSystemConfig) {
  const project = resolveDesignSystemPaths(rootInput);
  const context: InspectionContext = {
    root: project.root,
    design: project.design,
    config,
    findings: [],
  };
  const components: Array<{
    name: string;
    style?: { source: string; target: string };
  }> = [];
  const styleOwners = new Map<string, string>();

  if (!existsSync(project.components) || !statSync(project.components).isDirectory()) {
    return {
      components,
      findings: [{
        severity: "error" as const,
        message: "Missing source directory.",
        path: project.components,
      }],
    };
  }

  for (const entry of readdirSync(project.components).filter((name) => name.endsWith(".md")).sort()) {
    const documentPath = join(project.components, entry);
    const loaded = readFrontmatter(documentPath, "optional");
    if (loaded.kind !== "valid") {
      context.findings.push({ severity: "error", message: loaded.message, path: documentPath });
      continue;
    }

    const parsed = v.safeParse(componentSchema, loaded.document.data, { abortEarly: false });
    if (!parsed.success) {
      for (const issue of parsed.issues) {
        const location = issue.path?.map((item) => String(item.key)).join(".") || "/";
        context.findings.push({
          severity: "error",
          message: `${location} ${issue.message}`,
          path: documentPath,
        });
      }
      continue;
    }

    validateDocument(documentPath, loaded.document.body, context.findings);
    validateFileLink(context, documentPath, {
      label: "implementation",
      registry: "components",
      path: parsed.output.implementation,
    });
    if (parsed.output.storybook && !parsed.output.implementation) {
      context.findings.push({
        severity: "error",
        message: "Storybook metadata requires an implementation link.",
        path: documentPath,
      });
    }
    validateFileLink(context, documentPath, {
      label: "storybook",
      registry: "storybook",
      path: parsed.output.storybook,
    });
    if (parsed.output.storybook && parsed.output.tests?.includes(parsed.output.storybook)) {
      context.findings.push({
        severity: "error",
        message: "Record a Storybook assertion under storybook, not again under tests.",
        path: documentPath,
      });
    }
    for (const testPath of parsed.output.tests ?? []) {
      validateFileLink(context, documentPath, {
        label: "test",
        registry: "tests",
        path: testPath,
      });
    }

    const name = basename(entry, ".md");
    const cssSource = join(dirname(documentPath), `${name}.css`);
    if (!parsed.output.style && existsSync(cssSource)) {
      context.findings.push({
        severity: "error",
        message: `Canonical Component CSS requires style frontmatter: ${name}.css`,
        path: documentPath,
        source: cssSource,
      });
    }
    const style = parsed.output.style
      ? inspectStyle(context, documentPath, name, parsed.output.style, styleOwners)
      : undefined;

    components.push({ name, ...(style ? { style } : {}) });
  }

  for (const entry of readdirSync(project.components).filter((name) => name.endsWith(".css")).sort()) {
    const documentPath = join(project.components, `${basename(entry, ".css")}.md`);
    if (!existsSync(documentPath)) {
      context.findings.push({
        severity: "error",
        message: `Canonical Component CSS requires a same-name Component document: ${entry}`,
        path: join(project.components, entry),
      });
    }
  }

  return { components, findings: context.findings };
}

function validateDocument(path: string, body: string, findings: Finding[]) {
  if (!/^#\s+\S.+$/m.test(body)) {
    findings.push({ severity: "error", message: "Missing component title.", path });
  }

  const sections = [...body.matchAll(/^##\s+(.+?)\s*$/gm)];
  let previousIndex = -1;

  for (const heading of REQUIRED_HEADINGS) {
    const section = sections.find((match) =>
      match[1]?.trim().toLowerCase() === heading.toLowerCase()
    );
    if (!section) {
      findings.push({
        severity: "error",
        message: `Missing required heading: ${heading}.`,
        path,
      });
      continue;
    }
    const sectionIndex = sections.indexOf(section);
    if (sectionIndex < previousIndex) {
      findings.push({
        severity: "error",
        message: `Required heading is out of order: ${heading}.`,
        path,
      });
    }
    previousIndex = sectionIndex;

    const start = (section.index ?? 0) + section[0].length;
    const end = sections[sectionIndex + 1]?.index ?? body.length;
    if (body.slice(start, end).trim().length === 0) {
      findings.push({
        severity: "error",
        message: `Required section must not be empty: ${heading}.`,
        path,
      });
    }
  }
}

function validateFileLink(
  context: InspectionContext,
  documentPath: string,
  link: {
    label: string;
    registry: keyof DesignSystemConfig["paths"];
    path: string | undefined;
  },
) {
  if (!link.path) return;

  const target = validateTarget(context, documentPath, {
    ...link,
    path: link.path,
  });
  if (target && (!target.exists || !statSync(target.path).isFile())) {
    context.findings.push({
      severity: "error",
      message: `Linked ${link.label} file does not exist: ${link.path}`,
      path: documentPath,
      source: target.path,
    });
  }
}

function inspectStyle(
  context: InspectionContext,
  documentPath: string,
  componentName: string,
  path: string,
  owners: Map<string, string>,
) {
  const source = join(dirname(documentPath), `${componentName}.css`);
  const target = validateTarget(context, documentPath, {
    label: "style",
    registry: "styles",
    path,
  });

  if (!existsSync(source) || !statSync(source).isFile()) {
    context.findings.push({
      severity: "error",
      message: `Style metadata requires the same-name source file: ${componentName}.css`,
      path: documentPath,
      source,
    });
    return;
  }

  context.findings.push(...inspectComponentCss(source));
  if (!target) return;
  if (target.exists && !statSync(target.path).isFile()) {
    context.findings.push({
      severity: "error",
      message: `Linked style target is not a file: ${path}`,
      path: documentPath,
      source: target.path,
    });
    return;
  }

  const owner = owners.get(target.path);
  if (owner) {
    context.findings.push({
      severity: "error",
      message: `Component style target is already owned by ${owner}.`,
      path: documentPath,
      source: target.path,
    });
    return;
  }

  owners.set(target.path, documentPath);
  return { source, target: target.path };
}

function validateTarget(
  context: InspectionContext,
  documentPath: string,
  link: {
    label: string;
    registry: keyof DesignSystemConfig["paths"];
    path: string;
  },
) {
  const target = resolveProjectPath(context.root, link.path);
  let message: string | undefined;

  if (!target.insideRoot) {
    message = `Linked ${link.label} path escapes the project root: ${target.relativePath}`;
  } else if (insideDesignDirectory(context.design, target.path)) {
    message = `Linked ${link.label} path must stay outside .design.`;
  } else if (!context.config.paths[link.registry]?.some((root) => isInside(context.root, root, target.path))) {
    message = `Linked ${link.label} path must be inside a registered paths.${link.registry} directory.`;
  }

  if (!message) return target;

  context.findings.push({
    severity: "error",
    message,
    path: documentPath,
    source: target.path,
  });
}

function insideDesignDirectory(designRoot: string, target: string) {
  return target === designRoot || target.startsWith(`${designRoot}/`);
}

function isInside(projectRoot: string, registeredRoot: string, target: string) {
  const root = resolveProjectPath(projectRoot, registeredRoot).path;
  const pathFromRoot = relative(root, target);
  return pathFromRoot === "" || (!pathFromRoot.startsWith("..") && !isAbsolute(pathFromRoot));
}
