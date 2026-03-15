from PIL import Image
import pytesseract

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

image = Image.open("uploads/test.png")
text = pytesseract.image_to_string(image)

print("Extracted Text:")
print(text)