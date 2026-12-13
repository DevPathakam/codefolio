import { pipeline, TextGenerationPipeline } from "@huggingface/transformers";

const MODEL = "onnx-community/Qwen2.5-1.5B-Instruct";

let generator: TextGenerationPipeline | null = null;
let loadingPromise: Promise<TextGenerationPipeline> | null = null;

async function loadModel() {
  if (generator) return generator;

  // Prevent multiple initializations.
  if (!loadingPromise) {
    self.postMessage({ status: "loading" });

    loadingPromise = pipeline("text-generation", MODEL, {
      dtype: "q4",
      progress_callback: (progress: unknown) => {
        self.postMessage({ status: "progress", progress });
      },
    });
  }

  try {
    generator = await loadingPromise;
    self.postMessage({ status: "ready" });
    return generator;
  } catch (error) {
    loadingPromise = null;
    throw error;
  }
}

self.addEventListener("message", async (event: MessageEvent) => {
  const { type, question } = event.data;

  try {
    const model = await loadModel();

    if (type === "load") return;

    if (type === "generate" && question?.trim()) {
      self.postMessage({ status: "generating" });

      const messages = [
        {
          role: "system",
          content:
            "You are Aman's portfolio assistant. Answer concisely. " +
            "Only answer questions about Aman using supplied portfolio context. " +
            "If the answer is unavailable, say you don't have that information.",
        },
        {
          role: "user",
          content: question,
        },
      ];

      const output = await model(messages, {
        max_new_tokens: 120,
        do_sample: false,
      });

      const generated = output[0].generated_text;
      const answer =
        typeof generated === "string"
          ? generated
          : generated[generated.length - 1]?.content;

      self.postMessage({ status: "complete", answer });
    }
  } catch (error) {
    self.postMessage({
      status: "error",
      message: error instanceof Error ? error.message : String(error),
    });
  }
});