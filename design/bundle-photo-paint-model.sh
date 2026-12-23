#!/usr/bin/env bash
set -euo pipefail
assets="$1"
temp="$2"
mkdir -p "$assets/paint-model" "$assets/licenses" "$temp"
# Public Apache/MIT MobileSAM ONNX export (Acly). Verify exact published hashes.
curl --fail --location --retry 3 --max-time 240 -o "$assets/paint-model/encoder.onnx" https://huggingface.co/Acly/MobileSAM/resolve/main/mobile_sam_image_encoder.onnx
curl --fail --location --retry 3 --max-time 240 -o "$assets/paint-model/decoder.onnx" https://huggingface.co/Acly/MobileSAM/resolve/main/sam_mask_decoder_single.onnx
(cd "$assets/paint-model"; printf '%s  %s\n' '580f5fb648ea1062c0aabc26217aed56921985f03f0cbbd852bba81d760cc749' encoder.onnx '93915fc7c993ab9d59ab8c9ccd3bce37f7509c81ab4150a74abd4d2abbd8570d' decoder.onnx | sha256sum --check)
npm install --prefix "$temp" --ignore-scripts --no-audit --no-fund --save-exact onnxruntime-web@1.20.1
for file in ort.min.js ort-wasm-simd-threaded.mjs ort-wasm-simd-threaded.wasm; do
 cp "$temp/node_modules/onnxruntime-web/dist/$file" "$assets/paint-model/$file"
done
curl --fail --location --retry 2 --max-time 60 -o "$assets/licenses/mobilesam-apache-2.0.txt" https://raw.githubusercontent.com/ChaoningZhang/MobileSAM/master/LICENSE
curl --fail --location --retry 2 --max-time 60 -o "$assets/licenses/onnxruntime-mit.txt" https://raw.githubusercontent.com/microsoft/onnxruntime/v1.20.1/LICENSE
curl --fail --location --retry 2 --max-time 60 -o "$assets/licenses/onnxruntime-third-party-notices.txt" https://raw.githubusercontent.com/microsoft/onnxruntime/v1.20.1/ThirdPartyNotices.txt
cat > "$assets/licenses/paint-model-attribution.txt" <<'ATTR'
MobileSAM, Chaoning Zhang et al., Faster Segment Anything: Towards Lightweight SAM for Mobile Applications (2023); Apache License 2.0.
Original source https://github.com/ChaoningZhang/MobileSAM
ONNX conversion by Acly (MIT): https://huggingface.co/Acly/MobileSAM
Exact encoder and single-mask decoder SHA-256 are pinned in bundle-photo-paint-model.sh.
ONNX Runtime Web 1.20.1, Microsoft and contributors, MIT license and third-party notices included.
Inference is local, no API service. The model is class agnostic and its proposals require review.

MIT license for Acly's ONNX conversion (as indicated on the model card):
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:
The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
ATTR
echo 'PASS OFFLINE_MOBILESAM_ASSETS exact model hashes and bundled WASM runtime'
# Official OpenCV Zoo Apache-2.0 LaMa ONNX (2025 Jan), local object cleanup.
curl --fail --location --retry 3 --max-time 300 -o "$assets/paint-model/lama.onnx" https://media.githubusercontent.com/media/opencv/opencv_zoo/main/models/inpainting_lama/inpainting_lama_2025jan.onnx
(cd "$assets/paint-model"; printf '%s  %s\n' '7df918ac3921d3daf0aae1d219776cf0dc4e4935f035af81841b40adcf74fdf2' lama.onnx | sha256sum --check)
curl --fail --location --retry 2 --max-time 60 -o "$assets/licenses/lama-apache-2.0.txt" https://raw.githubusercontent.com/opencv/opencv_zoo/main/models/inpainting_lama/LICENSE
cat >> "$assets/licenses/paint-model-attribution.txt" <<'ATTR'
LaMa, Suvorov et al., Resolution-Robust Large Mask Inpainting with Fourier Convolutions.
Apache-2.0 ONNX release from OpenCV Zoo: https://github.com/opencv/opencv_zoo/tree/main/models/inpainting_lama
ONNX source: https://huggingface.co/Carve/LaMa-ONNX
Inpainted hidden details are approximate generated previews, not actual measured structures.
ATTR
echo 'PASS OFFLINE_LAMA_ASSET exact model hash and Apache license'
