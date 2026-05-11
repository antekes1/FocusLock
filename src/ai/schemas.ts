export const VERIFICATION_SCHEMA = {
  type: "json_schema",
  json_schema: {
    name: "VerificationResult",
    strict: true,
    schema: {
      type: "object",
      properties: {
        verified: {
          type: "boolean",
          description: "Whether the task was completed successfully",
        },
        reason: {
          type: "string",
          description: "Short explanation of the decision",
        },
      },
      required: ["verified", "reason"],
      additionalProperties: false,
    },
  },
};
