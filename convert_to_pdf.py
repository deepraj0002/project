#!/usr/bin/env python3
"""
Script to convert Markdown documentation to PDF
Requires: markdown2, weasyprint
Install: pip install markdown2 weasyprint
"""

import markdown2
import weasyprint
import os
from pathlib import Path

def convert_markdown_to_pdf(markdown_file, output_pdf):
    """Convert Markdown file to PDF"""
    
    # Read the markdown file
    with open(markdown_file, 'r', encoding='utf-8') as f:
        markdown_content = f.read()
    
    # Convert markdown to HTML
    html_content = markdown2.markdown(
        markdown_content,
        extras=[
            'tables',
            'fenced-code-blocks',
            'code-friendly',
            'cuddled-lists',
            'markdown-in-html',
            'toc'
        ]
    )
    
    # Add CSS styling
    css_styles = """
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            margin: 40px;
            color: #333;
        }
        
        h1 {
            color: #2c3e50;
            border-bottom: 3px solid #3498db;
            padding-bottom: 10px;
        }
        
        h2 {
            color: #34495e;
            border-bottom: 2px solid #ecf0f1;
            padding-bottom: 5px;
            margin-top: 30px;
        }
        
        h3 {
            color: #7f8c8d;
            margin-top: 25px;
        }
        
        code {
            background-color: #f8f9fa;
            padding: 2px 4px;
            border-radius: 3px;
            font-family: 'Courier New', monospace;
            font-size: 0.9em;
        }
        
        pre {
            background-color: #f8f9fa;
            padding: 15px;
            border-radius: 5px;
            border-left: 4px solid #3498db;
            overflow-x: auto;
        }
        
        pre code {
            background-color: transparent;
            padding: 0;
        }
        
        table {
            border-collapse: collapse;
            width: 100%;
            margin: 20px 0;
        }
        
        th, td {
            border: 1px solid #ddd;
            padding: 12px;
            text-align: left;
        }
        
        th {
            background-color: #3498db;
            color: white;
        }
        
        tr:nth-child(even) {
            background-color: #f2f2f2;
        }
        
        blockquote {
            border-left: 4px solid #3498db;
            margin: 20px 0;
            padding-left: 20px;
            color: #7f8c8d;
        }
        
        ul, ol {
            margin: 15px 0;
            padding-left: 30px;
        }
        
        li {
            margin: 5px 0;
        }
        
        .toc {
            background-color: #f8f9fa;
            padding: 20px;
            border-radius: 5px;
            margin: 20px 0;
        }
        
        .toc ul {
            list-style-type: none;
            padding-left: 0;
        }
        
        .toc li {
            margin: 5px 0;
        }
        
        .toc a {
            text-decoration: none;
            color: #3498db;
        }
        
        .toc a:hover {
            text-decoration: underline;
        }
        
        @page {
            margin: 2cm;
            size: A4;
        }
        
        @media print {
            body {
                margin: 20px;
            }
        }
    </style>
    """
    
    # Create complete HTML document
    html_document = f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>SkillSphere Java Frontend Documentation</title>
        {css_styles}
    </head>
    <body>
        {html_content}
    </body>
    </html>
    """
    
    # Convert HTML to PDF
    weasyprint.HTML(string=html_document).write_pdf(output_pdf)
    
    print(f"✅ Successfully converted {markdown_file} to {output_pdf}")

def main():
    """Main function"""
    # Get current directory
    current_dir = Path(__file__).parent
    
    # Input and output files
    markdown_file = current_dir / "Java_Frontend_Documentation.md"
    output_pdf = current_dir / "SkillSphere_Java_Frontend_Documentation.pdf"
    
    # Check if markdown file exists
    if not markdown_file.exists():
        print(f"❌ Error: {markdown_file} not found!")
        return
    
    try:
        # Convert markdown to PDF
        convert_markdown_to_pdf(markdown_file, output_pdf)
        print(f"📄 PDF generated: {output_pdf}")
        print(f"📁 Location: {output_pdf.absolute()}")
        
    except ImportError as e:
        print("❌ Error: Required packages not installed!")
        print("Please install required packages:")
        print("pip install markdown2 weasyprint")
        print(f"Error details: {e}")
        
    except Exception as e:
        print(f"❌ Error converting to PDF: {e}")

if __name__ == "__main__":
    main()
