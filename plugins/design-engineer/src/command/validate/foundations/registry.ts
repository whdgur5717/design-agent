import { colorFoundation } from "./color.js";
import { structuredFoundations } from "./structured.js";
import { defineFoundationRoute } from "./types.js";
import { foundationSchemas } from "../../../schema/foundation.js";

export const foundationRoutes = [
  defineFoundationRoute({
    name: "color",
    schema: foundationSchemas.color,
    requiredHeadings: [
      "Direction",
      "Palette rationale",
      "Role rules",
      "Mode behavior",
      "Accessibility",
      "Prohibitions",
    ],
    ...colorFoundation,
  }),
  defineFoundationRoute({
    name: "typography",
    schema: foundationSchemas.typography,
    requiredHeadings: ["Direction", "Font selection", "Scale rules", "Usage", "Accessibility", "Prohibitions"],
    ...structuredFoundations.typography,
  }),
  defineFoundationRoute({
    name: "spacing",
    schema: foundationSchemas.spacing,
    requiredHeadings: ["Density", "Scale rationale", "Relationship rules", "Usage", "Prohibitions"],
    ...structuredFoundations.spacing,
  }),
  defineFoundationRoute({
    name: "radius",
    schema: foundationSchemas.radius,
    requiredHeadings: ["Character", "Hierarchy", "Usage", "Prohibitions"],
    ...structuredFoundations.radius,
  }),
  defineFoundationRoute({
    name: "elevation",
    schema: foundationSchemas.elevation,
    requiredHeadings: ["Model", "Contexts", "Representation", "Mode behavior", "Usage", "Prohibitions"],
    ...structuredFoundations.elevation,
  }),
  defineFoundationRoute({
    name: "motion",
    schema: foundationSchemas.motion,
    requiredHeadings: ["Character", "Usage mapping", "Reduced motion", "Prohibitions"],
    ...structuredFoundations.motion,
  }),
  defineFoundationRoute({
    name: "layout",
    schema: foundationSchemas.layout,
    requiredHeadings: ["Structure", "Contexts", "Alignment", "Responsive relationship", "Prohibitions"],
    ...structuredFoundations.layout,
  }),
  defineFoundationRoute({
    name: "responsive",
    schema: foundationSchemas.responsive,
    requiredHeadings: ["Supported range", "Breakpoint rationale", "Transformation rules", "Input behavior", "Prohibitions"],
    ...structuredFoundations.responsive,
  }),
  defineFoundationRoute({
    name: "state",
    schema: foundationSchemas.state,
    requiredHeadings: ["State model", "Feedback rules", "Input modalities", "Accessibility", "Prohibitions"],
    ...structuredFoundations.state,
  }),
  defineFoundationRoute({
    name: "accessibility",
    schema: foundationSchemas.accessibility,
    requiredHeadings: ["Standard", "Keyboard", "Focus", "Targets", "Color and contrast", "Motion", "Content"],
    ...structuredFoundations.accessibility,
  }),
  defineFoundationRoute({
    name: "iconography",
    schema: foundationSchemas.iconography,
    requiredHeadings: ["Source", "Visual rules", "Optical rules", "Accessibility", "Prohibitions"],
    ...structuredFoundations.iconography,
  }),
] as const;
