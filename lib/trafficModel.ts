import type { ObjectDetection } from "@tensorflow-models/coco-ssd";

let modelPromise: Promise<ObjectDetection> | null = null;

export async function getTrafficObjectDetector() {
  if (!modelPromise) {
    modelPromise = (async () => {
      const tf = await import("@tensorflow/tfjs");
      await import("@tensorflow/tfjs-backend-webgl");

      try {
        await tf.setBackend("webgl");
      } catch {
        await tf.setBackend("cpu");
      }

      await tf.ready();
      const cocoSsd = await import("@tensorflow-models/coco-ssd");
      return cocoSsd.load({ base: "mobilenet_v2" });
    })();
  }

  return modelPromise;
}
