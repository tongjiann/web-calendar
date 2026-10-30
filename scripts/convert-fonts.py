"""从项目现有 TTC 提取 Web 字体；需要 fonttools 和 brotli。"""
from pathlib import Path
from fontTools.ttLib import TTCollection

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'src/assets/fonts'
OUTPUT.mkdir(parents=True, exist_ok=True)
collection = TTCollection(ROOT / 'public/ChalkboardSE.ttc')
for index, weight in [(1, 'Regular'), (2, 'Bold')]:
    font = collection.fonts[index]
    font.flavor = 'woff2'
    font.save(OUTPUT / f'ChalkboardSE-{weight}.woff2')
