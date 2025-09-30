# PDF Conversion Instructions

This document provides instructions for converting the Java Frontend Documentation from Markdown to PDF.

## 📄 Available Files

- `Java_Frontend_Documentation.md` - Complete documentation in Markdown format
- `convert_to_pdf.py` - Python script for conversion
- `convert_to_pdf.bat` - Windows batch script for conversion
- `style.css` - CSS styling for the PDF

## 🛠️ Conversion Methods

### Method 1: Using Python Script (Recommended)

#### Prerequisites
```bash
pip install markdown2 weasyprint
```

#### Run Conversion
```bash
python convert_to_pdf.py
```

### Method 2: Using Pandoc (Alternative)

#### Prerequisites
1. Install Pandoc: https://pandoc.org/installing.html
2. Install wkhtmltopdf: https://wkhtmltopdf.org/downloads.html

#### Run Conversion
```bash
# Windows
convert_to_pdf.bat

# Manual command
pandoc "Java_Frontend_Documentation.md" \
    -o "SkillSphere_Java_Frontend_Documentation.pdf" \
    --pdf-engine=wkhtmltopdf \
    --css=style.css \
    --toc \
    --number-sections \
    --metadata title="SkillSphere Java Frontend Documentation" \
    --metadata author="SkillSphere Team"
```

### Method 3: Online Converters

If the above methods don't work, you can use online converters:

1. **Markdown to PDF**: https://www.markdowntopdf.com/
2. **Pandoc Online**: https://pandoc.org/try/
3. **GitHub**: Upload to GitHub and use the built-in PDF viewer

### Method 4: VS Code Extension

1. Install "Markdown PDF" extension in VS Code
2. Open `Java_Frontend_Documentation.md`
3. Press `Ctrl+Shift+P` and run "Markdown PDF: Export (pdf)"

## 📋 Documentation Content

The documentation includes:

### 🎯 Project Overview
- Technology Stack
- File Structure
- Component Architecture

### ⚡ Features & Functionality
- Authentication & Authorization
- Student Features
- Instructor Features
- Admin Features
- Dashboard & Analytics
- Media Management

### 🔌 API Integration
- API Configuration
- Authentication Endpoints
- Course Endpoints
- Quiz Endpoints
- Media Endpoints
- Admin Endpoints

### 🚀 Setup & Deployment
- Local Development
- Environment Variables
- Build & Deploy
- Configuration Files

## 📊 File Structure

```
frontend/
├── Java_Frontend_Documentation.md      # Main documentation
├── convert_to_pdf.py                  # Python conversion script
├── convert_to_pdf.bat                 # Windows batch script
├── style.css                          # CSS styling
├── PDF_CONVERSION_README.md           # This file
└── SkillSphere_Java_Frontend_Documentation.pdf  # Generated PDF
```

## 🔧 Troubleshooting

### Common Issues

#### 1. Python Dependencies Not Found
```bash
# Install required packages
pip install markdown2 weasyprint

# If weasyprint fails, try:
pip install weasyprint --no-deps
```

#### 2. Pandoc Not Found
- Download and install Pandoc from: https://pandoc.org/installing.html
- Add Pandoc to your system PATH

#### 3. wkhtmltopdf Not Found
- Download and install wkhtmltopdf from: https://wkhtmltopdf.org/downloads.html
- Add wkhtmltopdf to your system PATH

#### 4. Permission Errors
- Run scripts as administrator (Windows)
- Check file permissions (Linux/Mac)

#### 5. Font Issues
- Install required fonts on your system
- Use system fonts in CSS

### Alternative Solutions

If none of the above methods work:

1. **Use Online Converter**: Copy the markdown content to an online converter
2. **Use GitHub**: Upload to GitHub repository and view as PDF
3. **Use Browser**: Open markdown in browser and print to PDF
4. **Use Word**: Copy content to Microsoft Word and save as PDF

## 📞 Support

If you encounter issues:

1. Check the troubleshooting section above
2. Verify all prerequisites are installed
3. Try alternative conversion methods
4. Check file permissions and paths

## 🎉 Success

After successful conversion, you should have:
- `SkillSphere_Java_Frontend_Documentation.pdf` - Professional PDF documentation
- Well-formatted content with proper styling
- Table of contents and page numbers
- Code syntax highlighting
- Professional layout and design

The PDF will contain comprehensive documentation of the Java Frontend including all features, API endpoints, configuration, and deployment instructions.
