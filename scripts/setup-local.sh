#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p .local-ai
(
 cd .local-ai
 if ! test -x bootstrap/bin/uv; then
   python3 -m pip install --target bootstrap uv==0.14.0
 fi
 export UV_CACHE_DIR="$PWD/cache" UV_PYTHON_INSTALL_DIR="$PWD/python"
 if ! test -x venv/bin/python; then bootstrap/bin/uv venv --python 3.11 venv; fi
 bootstrap/bin/uv pip install --python venv/bin/python torch==2.10.0 diffusers==0.33.1 transformers==4.51.3 accelerate numpy==1.26.4 pillow 'huggingface-hub<1'
 test -e package.json || echo '{"private":true,"type":"module"}' > package.json
 npm pkg set overrides.tar=^8.0.2
 npm install node-llama-cpp@3.22.5
 digest=85e4a5b7b8ef0e48af0e8658f5aaab9c2324c76c1641493f4d1e25fce54b18b9
 if ! test -s qwen.gguf; then
   curl -fL --retry 3 -C - "https://registry.ollama.ai/v2/library/qwen3/blobs/sha256:$digest" -o qwen.gguf.part
   echo "$digest  qwen.gguf.part" | shasum -a 256 -c -
   mv qwen.gguf.part qwen.gguf
 fi
 echo "$digest  qwen.gguf" | shasum -a 256 -c -
)
bash scripts/download-art.sh
echo 'Set LOCAL_AI=1 in .env.local and restart the local server.'
