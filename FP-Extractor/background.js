"use strict";
document.addEventListener('DOMContentLoaded', function() {
	console.log('page loaded');
});

const initialCode = function(){
  return {'basic':['',0], 'fonts':['',0], 'canvas':['',0], 'canplaytype': ['',0], 'tostring': ['',0], 'error':['',0]};
}
let jsCode = initialCode();
chrome.runtime.onMessage.addListener(
  function(message, sender, sendResponse) {
    console.log('get---', message.essential);
    let tabId = sender.tab.id;
      if(message.essential){
        for(let prop in message.essential){
          //deal with multiple fingerprinting scripts
          if(prop in jsCode && jsCode[prop][1] == tabId){
            jsCode[prop][0] += message.essential[prop];
            console.log('append code')
          }
          else{
            let tabIdArr = [];
            for(const[key,value] of Object.entries(jsCode)){
              tabIdArr.push(value[1])
            }
            console.log(tabIdArr);
            //reset code for new tab
            if(!tabIdArr.includes(tabId)){
              jsCode  = initialCode();
              console.log('new tab');
            }
            //not a new tab, reset the specific type only
            else{
              jsCode[prop] = ['', 0];
            }
            jsCode[prop] = [message.essential[prop], tabId];
          }
        }
        }
      }
);

chrome.browserAction.onClicked.addListener(function () {
  //generate HTML file
  var docContent = `<!DOCTYPE html><html><head><title>Fingerprinting</title></head><body>
  <h1>The page collects browser fingerprints.</h1>
  <a id="downloadAnchorElem">Download!</a>
  <div id="font"></div>
  </body><script>
  let fingerprints = {};
  let fontsDetected = {};
  let allFormatResults = [];
  let collectedProp = {};
  let tostringFlag = 0;
  let errorMessage = [];
  let collectedImg = [];
  let result = '';
  let fonts = '';
  let canvasFP = '';
  let mediaDevices = [];
  try{
    ${jsCode['basic'][0]}
  }catch(error){
    console.error(error);
  }
  try{
    ${jsCode['fonts'][0]}
  }catch(error){
    console.error(error);
  }
  try{
    ${jsCode['canvas'][0]}
  }catch(error){
    console.error(error);
  }
  try{
    ${jsCode['canplaytype'][0]}
  }catch(error){
    console.error(error);
  }
  try{
    ${jsCode['tostring'][0]}
  }catch(error){
    console.error(error);
  }
  try{
    ${jsCode['error'][0]}
  }catch(error){
    console.error(error);
  }
  function filterObj(obj){
    //remove duplicates
    let seen = [];
    let filteredObj = {};
    for (let property in obj){
      if(!seen.includes(property)){
      //convert obj and funtion
        if(["function", "object"].some(v => String(obj[property]).includes(v))){
          filteredObj[property] = String(obj[property]);
        }
        else if(obj[property] == undefined){
          continue;
        }
        else{
          filteredObj[property] = obj[property];
        }
          seen.push(property);
        }
    }
    return filteredObj;
  }
  const extractNavigator = function(){
    let navigatorObj = {};
    for(const prop in navigator){
      if(prop == "connection"){
        navigatorObj[prop] = {};
        for(eachProp in navigator[prop]){
           if(["function", "object"].some(v => String(navigator[prop][eachProp]).includes(v))){
              continue;
           }
          navigatorObj[prop][eachProp] = navigator[prop][eachProp];
        }
        continue;
      }
      if(["function", "object"].some(v => String(navigator[prop]).includes(v))){
        navigatorObj[prop] = String(navigator[prop]);
      }
      else{
        navigatorObj[prop] = navigator[prop];
      }
      }
    return navigatorObj;
  }
  const getWebGl = function(){
    var webglFP = {};
    var canvas = document.createElement('canvas');
    var gl = canvas.getContext('webgl');
    var debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    webglFP['37445'] = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
    webglFP['37446'] =  gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
    supportedExtensions = gl.getSupportedExtensions();
      if(gl.ACTIVE_TEXTURE) webglFP[gl.ACTIVE_TEXTURE] = gl.getParameter(gl.ACTIVE_TEXTURE);
      if(gl.ALIASED_LINE_WIDTH_RANGE) webglFP[gl.ALIASED_LINE_WIDTH_RANGE] = gl.getParameter(gl.ALIASED_LINE_WIDTH_RANGE);
      if(gl.ALIASED_POINT_SIZE_RANGE) webglFP[gl.ALIASED_POINT_SIZE_RANGE] = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE);
      if(gl.ALPHA_BITS) webglFP[gl.ALPHA_BITS] = gl.getParameter(gl.ALPHA_BITS);
      if(gl.ARRAY_BUFFER_BINDING) webglFP[gl.ARRAY_BUFFER_BINDING] = gl.getParameter(gl.ARRAY_BUFFER_BINDING);
      if(gl.BLEND) webglFP[gl.BLEND] = gl.getParameter(gl.BLEND);
      if(gl.BLEND_COLOR) webglFP[gl.BLEND_COLOR] = gl.getParameter(gl.BLEND_COLOR);
      if(gl.BLEND_DST_ALPHA) webglFP[gl.BLEND_DST_ALPHA] = gl.getParameter(gl.BLEND_DST_ALPHA);
      if(gl.BLEND_DST_RGB) webglFP[gl.BLEND_DST_RGB] = gl.getParameter(gl.BLEND_DST_RGB);
      if(gl.BLEND_EQUATION) webglFP[gl.BLEND_EQUATION] = gl.getParameter(gl.BLEND_EQUATION);
      if(gl.BLEND_EQUATION_ALPHA) webglFP[gl.BLEND_EQUATION_ALPHA] = gl.getParameter(gl.BLEND_EQUATION_ALPHA);
      if(gl.BLEND_EQUATION_RGB) webglFP[gl.BLEND_EQUATION_RGB] = gl.getParameter(gl.BLEND_EQUATION_RGB);
      if(gl.BLEND_SRC_ALPHA) webglFP[gl.BLEND_SRC_ALPHA] = gl.getParameter(gl.BLEND_SRC_ALPHA);
      if(gl.BLEND_SRC_RGB) webglFP[gl.BLEND_SRC_RGB] = gl.getParameter(gl.BLEND_SRC_RGB);
      if(gl.BLUE_BITS) webglFP[gl.BLUE_BITS] = gl.getParameter(gl.BLUE_BITS);
      if(gl.COLOR_CLEAR_VALUE) webglFP[gl.COLOR_CLEAR_VALUE] = gl.getParameter(gl.COLOR_CLEAR_VALUE);
      if(gl.COLOR_WRITEMASK) webglFP[gl.COLOR_WRITEMASK] = gl.getParameter(gl.COLOR_WRITEMASK);
      if(gl.COMPRESSED_TEXTURE_FORMATS) webglFP[gl.COMPRESSED_TEXTURE_FORMATS] = gl.getParameter(gl.COMPRESSED_TEXTURE_FORMATS);
      if(gl.CULL_FACE) webglFP[gl.CULL_FACE] = gl.getParameter(gl.CULL_FACE);
      if(gl.CULL_FACE_MODE) webglFP[gl.CULL_FACE_MODE] = gl.getParameter(gl.CULL_FACE_MODE);
      if(gl.CURRENT_PROGRAM) webglFP[gl.CURRENT_PROGRAM] = gl.getParameter(gl.CURRENT_PROGRAM);
      if(gl.DEPTH_BITS) webglFP[gl.DEPTH_BITS] = gl.getParameter(gl.DEPTH_BITS);
      if(gl.DEPTH_CLEAR_VALUE) webglFP[gl.DEPTH_CLEAR_VALUE] = gl.getParameter(gl.DEPTH_CLEAR_VALUE);
      if(gl.DEPTH_FUNC) webglFP[gl.DEPTH_FUNC] = gl.getParameter(gl.DEPTH_FUNC);
      if(gl.DEPTH_RANGE) webglFP[gl.DEPTH_RANGE] = gl.getParameter(gl.DEPTH_RANGE);
      if(gl.DEPTH_TEST) webglFP[gl.DEPTH_TEST] = gl.getParameter(gl.DEPTH_TEST);
      if(gl.DEPTH_WRITEMASK) webglFP[gl.DEPTH_WRITEMASK] = gl.getParameter(gl.DEPTH_WRITEMASK);
      if(gl.DITHER) webglFP[gl.DITHER] = gl.getParameter(gl.DITHER);
      if(gl.ELEMENT_ARRAY_BUFFER_BINDING) webglFP[gl.ELEMENT_ARRAY_BUFFER_BINDING] = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);
      if(gl.FRAMEBUFFER_BINDING) webglFP[gl.FRAMEBUFFER_BINDING] = gl.getParameter(gl.FRAMEBUFFER_BINDING);
      if(gl.FRONT_FACE) webglFP[gl.FRONT_FACE] = gl.getParameter(gl.FRONT_FACE);
      if(gl.GENERATE_MIPMAP_HINT) webglFP[gl.GENERATE_MIPMAP_HINT] = gl.getParameter(gl.GENERATE_MIPMAP_HINT);
      if(gl.GREEN_BITS) webglFP[gl.GREEN_BITS] = gl.getParameter(gl.GREEN_BITS);
      if(gl.IMPLEMENTATION_COLOR_READ_FORMAT) webglFP[gl.IMPLEMENTATION_COLOR_READ_FORMAT] = gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_FORMAT);
      if(gl.IMPLEMENTATION_COLOR_READ_TYPE) webglFP[gl.IMPLEMENTATION_COLOR_READ_TYPE] = gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_TYPE);
      if(gl.LINE_WIDTH) webglFP[gl.LINE_WIDTH] = gl.getParameter(gl.LINE_WIDTH);
      if(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS) webglFP[gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS] = gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS);
      if(gl.MAX_CUBE_MAP_TEXTURE_SIZE) webglFP[gl.MAX_CUBE_MAP_TEXTURE_SIZE] = gl.getParameter(gl.MAX_CUBE_MAP_TEXTURE_SIZE);
      if(gl.MAX_FRAGMENT_UNIFORM_VECTORS) webglFP[gl.MAX_FRAGMENT_UNIFORM_VECTORS] = gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS);
      if(gl.MAX_RENDERBUFFER_SIZE) webglFP[gl.MAX_RENDERBUFFER_SIZE] = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE);
      if(gl.MAX_TEXTURE_IMAGE_UNITS) webglFP[gl.MAX_TEXTURE_IMAGE_UNITS] = gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS);
      if(gl.MAX_TEXTURE_SIZE) webglFP[gl.MAX_TEXTURE_SIZE] = gl.getParameter(gl.MAX_TEXTURE_SIZE);
      if(gl.MAX_VARYING_VECTORS) webglFP[gl.MAX_VARYING_VECTORS] = gl.getParameter(gl.MAX_VARYING_VECTORS);
      if(gl.MAX_VERTEX_ATTRIBS) webglFP[gl.MAX_VERTEX_ATTRIBS] = gl.getParameter(gl.MAX_VERTEX_ATTRIBS);
      if(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) webglFP[gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS] = gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS);
      if(gl.MAX_VERTEX_UNIFORM_VECTORS) webglFP[gl.MAX_VERTEX_UNIFORM_VECTORS] = gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS);
      if(gl.MAX_VIEWPORT_DIMS) webglFP[gl.MAX_VIEWPORT_DIMS] = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
      if(gl.PACK_ALIGNMENT) webglFP[gl.PACK_ALIGNMENT] = gl.getParameter(gl.PACK_ALIGNMENT);
      if(gl.POLYGON_OFFSET_FACTOR) webglFP[gl.POLYGON_OFFSET_FACTOR] = gl.getParameter(gl.POLYGON_OFFSET_FACTOR);
      if(gl.POLYGON_OFFSET_FILL) webglFP[gl.POLYGON_OFFSET_FILL] = gl.getParameter(gl.POLYGON_OFFSET_FILL);
      if(gl.POLYGON_OFFSET_UNITS) webglFP[gl.POLYGON_OFFSET_UNITS] = gl.getParameter(gl.POLYGON_OFFSET_UNITS);
      if(gl.RED_BITS) webglFP[gl.RED_BITS] = gl.getParameter(gl.RED_BITS);
      if(gl.RENDERBUFFER_BINDING) webglFP[gl.RENDERBUFFER_BINDING] = gl.getParameter(gl.RENDERBUFFER_BINDING);
      if(gl.RENDERER) webglFP[gl.RENDERER] = gl.getParameter(gl.RENDERER);
      if(gl.SAMPLE_BUFFERS) webglFP[gl.SAMPLE_BUFFERS] = gl.getParameter(gl.SAMPLE_BUFFERS);
      if(gl.SAMPLE_COVERAGE_INVERT) webglFP[gl.SAMPLE_COVERAGE_INVERT] = gl.getParameter(gl.SAMPLE_COVERAGE_INVERT);
      if(gl.SAMPLE_COVERAGE_VALUE) webglFP[gl.SAMPLE_COVERAGE_VALUE] = gl.getParameter(gl.SAMPLE_COVERAGE_VALUE);
      if(gl.SAMPLES) webglFP[gl.SAMPLES] = gl.getParameter(gl.SAMPLES);
      if(gl.SCISSOR_BOX) webglFP[gl.SCISSOR_BOX] = gl.getParameter(gl.SCISSOR_BOX);
      if(gl.SCISSOR_TEST) webglFP[gl.SCISSOR_TEST] = gl.getParameter(gl.SCISSOR_TEST);
      if(gl.SHADING_LANGUAGE_VERSION) webglFP[gl.SHADING_LANGUAGE_VERSION] = gl.getParameter(gl.SHADING_LANGUAGE_VERSION);
      if(gl.STENCIL_BACK_FAIL) webglFP[gl.STENCIL_BACK_FAIL] = gl.getParameter(gl.STENCIL_BACK_FAIL);
      if(gl.STENCIL_BACK_FUNC) webglFP[gl.STENCIL_BACK_FUNC] = gl.getParameter(gl.STENCIL_BACK_FUNC);
      if(gl.STENCIL_BACK_PASS_DEPTH_FAIL) webglFP[gl.STENCIL_BACK_PASS_DEPTH_FAIL] = gl.getParameter(gl.STENCIL_BACK_PASS_DEPTH_FAIL);
      if(gl.STENCIL_BACK_PASS_DEPTH_PASS) webglFP[gl.STENCIL_BACK_PASS_DEPTH_PASS] = gl.getParameter(gl.STENCIL_BACK_PASS_DEPTH_PASS);
      if(gl.STENCIL_BACK_REF) webglFP[gl.STENCIL_BACK_REF] = gl.getParameter(gl.STENCIL_BACK_REF);
      if(gl.STENCIL_BACK_VALUE_MASK) webglFP[gl.STENCIL_BACK_VALUE_MASK] = gl.getParameter(gl.STENCIL_BACK_VALUE_MASK);
      if(gl.STENCIL_BACK_WRITEMASK) webglFP[gl.STENCIL_BACK_WRITEMASK] = gl.getParameter(gl.STENCIL_BACK_WRITEMASK);
      if(gl.STENCIL_BITS) webglFP[gl.STENCIL_BITS] = gl.getParameter(gl.STENCIL_BITS);
      if(gl.STENCIL_CLEAR_VALUE) webglFP[gl.STENCIL_CLEAR_VALUE] = gl.getParameter(gl.STENCIL_CLEAR_VALUE);
      if(gl.STENCIL_FAIL) webglFP[gl.STENCIL_FAIL] = gl.getParameter(gl.STENCIL_FAIL);
      if(gl.STENCIL_FUNC) webglFP[gl.STENCIL_FUNC] = gl.getParameter(gl.STENCIL_FUNC);
      if(gl.STENCIL_PASS_DEPTH_FAIL) webglFP[gl.STENCIL_PASS_DEPTH_FAIL] = gl.getParameter(gl.STENCIL_PASS_DEPTH_FAIL);
      if(gl.STENCIL_PASS_DEPTH_PASS) webglFP[gl.STENCIL_PASS_DEPTH_PASS] = gl.getParameter(gl.STENCIL_PASS_DEPTH_PASS);
      if(gl.STENCIL_REF) webglFP[gl.STENCIL_REF] = gl.getParameter(gl.STENCIL_REF);
      if(gl.STENCIL_TEST) webglFP[gl.STENCIL_TEST] = gl.getParameter(gl.STENCIL_TEST);
      if(gl.STENCIL_VALUE_MASK) webglFP[gl.STENCIL_VALUE_MASK] = gl.getParameter(gl.STENCIL_VALUE_MASK);
      if(gl.STENCIL_WRITEMASK) webglFP[gl.STENCIL_WRITEMASK] = gl.getParameter(gl.STENCIL_WRITEMASK);
      if(gl.SUBPIXEL_BITS) webglFP[gl.SUBPIXEL_BITS] = gl.getParameter(gl.SUBPIXEL_BITS);
      if(gl.TEXTURE_BINDING_2D) webglFP[gl.TEXTURE_BINDING_2D] = gl.getParameter(gl.TEXTURE_BINDING_2D);
      if(gl.TEXTURE_BINDING_CUBE_MAP) webglFP[gl.TEXTURE_BINDING_CUBE_MAP] = gl.getParameter(gl.TEXTURE_BINDING_CUBE_MAP);
      if(gl.UNPACK_ALIGNMENT) webglFP[gl.UNPACK_ALIGNMENT] = gl.getParameter(gl.UNPACK_ALIGNMENT);
      if(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL) webglFP[gl.UNPACK_COLORSPACE_CONVERSION_WEBGL] = gl.getParameter(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL);
      if(gl.UNPACK_FLIP_Y_WEBGL) webglFP[gl.UNPACK_FLIP_Y_WEBGL] = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);
      if(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL) webglFP[gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL] = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);
      if(gl.VENDOR) webglFP[gl.VENDOR] = gl.getParameter(gl.VENDOR);
      if(gl.VERSION) webglFP[gl.VERSION] = gl.getParameter(gl.VERSION);
      if(gl.VIEWPORT) webglFP[gl.VIEWPORT] = gl.getParameter(gl.VIEWPORT);
    console.log('webgl--', webglFP, supportedExtensions);
    return [webglFP, supportedExtensions];
  }
  const extractFP = function(){
    fingerprints["navigator"] = extractNavigator();
    collectedProp = filterObj(collectedProp);
    console.log(collectedProp);
    fingerprints["basicFP"] = collectedProp;
    if(Object.keys(fontsDetected).length > 3){
      fingerprints["jsfonts"] = fontsDetected;
    }
    if(collectedImg.length >= 1){
      fingerprints["imageData"] = collectedImg;
    }
    const webglFP = getWebGl();
    fingerprints["webGlParameters"] = webglFP[0];
    fingerprints["webGlExtensions"] = webglFP[1];
    if(Object.keys(allFormatResults).length > 0){
      fingerprints["canPlayType"] = allFormatResults;
    }
    if(tostringFlag){
      fingerprints["toString"] = 1;
    }
    if(errorMessage.length > 0){
      fingerprints["error-dialogHelper"] = errorMessage;
    }
    if(mediaDevices.length > 0){
      fingerprints["enumerateDevices"] = mediaDevices;
    }
    let dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(fingerprints, null, 2));
    var dlAnchorElem = document.getElementById('downloadAnchorElem');
    dlAnchorElem.setAttribute("href",dataStr);
    dlAnchorElem.setAttribute("download", "data.json");
    dlAnchorElem.click();
  }
  // run after returned Promise, e.g., MediaDevices.enumerateDevices()
  setTimeout(extractFP, 1000);

  </script>
  </html>`;
  //html file to download
  var doc = URL.createObjectURL( new Blob([docContent], {type: 'text/html'}) );
  chrome.downloads.download({ url: doc, filename: 'fingerprint.html', conflictAction: 'overwrite', saveAs: true });
});

