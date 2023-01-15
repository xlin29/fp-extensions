# FP Extractor

The extension replicates the fingierprinting process of a target web page. 

- Stay on the target page for **a few seconds** to allow the page's fingerprinting process and extensions's fingerprinting extraction to complete
- Click the extension to download the generated HTML file 
- Visit the HTML page to download the device's fingerprints to a JSON file, which can be used as an input for Spoofer extension. 
    - For remote testing, you can send the fingerprints to the server once the remote device visits the HTML page.
- The extension doesn’t extract request headers since the headers are collected on the server side.

# FP Spoofer
The extension reports fake fingerprinting values. 

* Input fingerprints are in data.json file. 

