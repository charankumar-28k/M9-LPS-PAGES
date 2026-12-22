import { CreateWebWorkerMLCEngine } from '@mlc-ai/web-llm';

export const SELECTED_WEBLLM_MODEL = 'Llama-3.2-1B-Instruct-q4f16_1-MLC';
export const SELECTED_MODEL_INFO = {
  id: SELECTED_WEBLLM_MODEL,
  displayName: 'Llama 3.2 1B Instruct (4-bit)',
  estimatedDownloadSize: '~880 MB – 1.1 GB',
  tradeOff:
    'Compact 1B quantized model chosen for faster browser download and responsive WebGPU inference on consumer devices, while still following structured instructions.',
};

let engineInstance = null;
let enginePromise = null;

/**
 * Check if the current browser/device supports WebGPU.
 */
export async function checkWebGPUSupport() {
  if (typeof navigator === 'undefined' || !('gpu' in navigator) || !navigator.gpu) {
    return {
      supported: false,
      reason: 'WebGPU is not available in this browser or device.',
    };
  }
  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
      return {
        supported: false,
        reason: 'No compatible WebGPU graphics adapter was found.',
      };
    }
    return { supported: true, reason: null };
  } catch (err) {
    return {
      supported: false,
      reason: err?.message || 'Failed to initialize WebGPU adapter.',
    };
  }
}

/**
 * Lazily initialize and return the central WebLLM engine instance.
 * Runs inference in a dedicated Web Worker so the main UI thread stays responsive.
 */
export async function getOrCreateWebLLMEngine(onProgress) {
  if (engineInstance) {
    return engineInstance;
  }
  if (enginePromise) {
    return enginePromise;
  }

  enginePromise = (async () => {
    const gpuCheck = await checkWebGPUSupport();
    if (!gpuCheck.supported) {
      throw new Error(gpuCheck.reason);
    }

    const worker = new Worker(new URL('../workers/webllm.worker.js', import.meta.url), {
      type: 'module',
    });

    const engine = await CreateWebWorkerMLCEngine(worker, SELECTED_WEBLLM_MODEL, {
      initProgressCallback: (report) => {
        if (typeof onProgress === 'function') {
          onProgress({
            progress: typeof report?.progress === 'number' ? report.progress : 0,
            text: report?.text || 'Initializing local AI model...',
          });
        }
      },
    });

    engineInstance = engine;
    return engine;
  })().catch((err) => {
    enginePromise = null;
    throw err;
  });

  return enginePromise;
}

export function isWebLLMEngineReady() {
  return Boolean(engineInstance);
}
