# The Desi Edition model server

The Editorial Desk at `/editorial` sends verified evidence to Qwen 3.5 9B and sends editor-reviewed English or Telugu scripts to AI4Bharat Indic Parler-TTS. Generated drafts stay in the desk for review. Audio can be played and downloaded as a WAV file.

## Run inference on a model host

Use a machine with enough disk and memory for both models. CPU inference is supported. A CUDA GPU is preferable for interactive audio previews. Prepare a Python 3.11 virtual environment and install the PyTorch build for the host before installing the narration dependencies.

1. Install Ollama, start it on the model host, and run `ollama pull qwen3.5:9b`.
2. From this directory, install the narration dependencies with `python -m pip install -r requirements.txt`.
3. Get access to the gated Indic Parler-TTS checkpoint on Hugging Face. Put a read-scoped `HF_TOKEN` in the model host’s service environment so the checkpoint can be downloaded.
4. Generate a strong random value for `DESI_MODEL_TOKEN` and store it in the model host’s service environment. Run `python server.py`. The gateway listens on `127.0.0.1:8788` by default. It sends Ollama requests to `http://127.0.0.1:11434`. The first narration request downloads and loads Indic Parler-TTS.
5. Route an HTTPS hostname on the model host to the gateway using the host’s HTTPS reverse proxy. Set a proxy timeout of at least 180 seconds. Supply `DESI_MODEL_URL` (the HTTPS base URL of the gateway) and the same `DESI_MODEL_TOKEN` as server-side Sites environment values. Keep them out of browser code and Git.

Visit **Editorial desk → Open AI drafting desk**, add a verified fact with its source link, and generate a draft. Check the citations and review the narration script before playing the preview. This flow accepts one story at a time. Published stories and briefing playlists use the site's existing demo content.

[Ollama model](https://ollama.com/library/qwen3.5:9b) · [Indic Parler-TTS model and voice samples](https://huggingface.co/ai4bharat/indic-parler-tts)
