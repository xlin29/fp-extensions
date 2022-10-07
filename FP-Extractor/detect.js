/**
 * The extension extracts fingerprinting attributes used on targe web page
 * We need to stay on the target page for a few seconds so the page's fingerprinting and extraction can be done
 */

chrome.runtime.onMessage.addListener(
  function(message, sender, sendResponse) {
	sendResponse({backmessage: 'true'});
});


// inject the function on document-start
const fpInject = function () {
  /**
   * done: window, screen, navigator, enumerateDevices, timezoneoffset, canvas, webGL, fonts,
   * supported media formats, toString, dialoghelper error
   */


//--------------------------------------------NAVIGATOR, WINDOW, SCREEN----------------------------------------
  let propTrace = [];
  let propAccesses = [];
  let fonts = [];

  /**
  * detect property access
  * if access to navigator property detected, we will generate the code to obtain all properties of navigator
  * in case target website count the number of navigator's properties
  * @param  {object}  window, screen, navigator
  * @param  {array}   properties
  * @return {object}
  */

  const traceProperties = function (obj, propKeys) {
    // Store the property data here
    let propData = Object.create(null);
    // Replace each property with a getter and a setter
    propKeys.forEach(function (propKey) {
      try{
        propData[propKey] = obj[propKey];
        Object.defineProperty(obj, propKey, {
          //enumerable is required otherwise the property cannot be retrieved or looped through
          enumerable: true,
          get: function () {
            let argus = [];
            for(let each in arguments){
              argus.push(arguments[each]);
            }
            if (!propAccesses.includes(propKey)){
              propAccesses.push(propKey);
              if(argus.length > 0)
                propTrace.push({[obj.constructor.name]: propKey, 'arguments': argus});
              propTrace.push({[obj.constructor.name]: propKey})
            }
            return propData[propKey];
            },
          });
      }catch(e){
        console.log('error--',propKey, e);
      }
  })
    return obj;
    }

  /**
   * identify the access to plugins\mimeTypes
   * @param  {array}   property access
   * @return {boolean}
   */
  function ifPlugin(propTrace){
    for(let i = 0; i < propTrace.length; i++){
      if (['mimeTypes', 'plugins'].some(word => Object.values(propTrace[i]).includes(word))){
        return true;
      }
    }
    return false;
  }

   /**
   * generate code for accessing navigator, window, and screen properties
   * @param  {array}   property access
   * @return {string}
   */
  function generatePropCode(propTrace){
    let propCode = `result = ''\n`;
    //no need to extract mimeTypes and plugins since they are fixed
    // mimeTypes and plugins are referencing each other
    // if (ifPlugin(propTrace)){
    //   propCode +=  `var pluginArr = [];\nvar mimeTypeArr = [];\n`
    //   propCode += `for (var i=0; i < navigator.plugins.length; i++){
    //     var plugin = navigator.plugins[i];
    //     pluginArr.push({'description': plugin.description, 'filename': plugin.filename, 'length': plugin.length, 'name': plugin.name});
    //   }\n`
    //   propCode += `for (var j=0; j < navigator.mimeTypes.length; j++){
    //     var mimeType = navigator.mimeTypes[j];
    //     mimeTypeArr.push({'description': mimeType.description, 'suffixes': mimeType.suffixes, 'type': mimeType.type});
    //   }\n`
    //   propCode += `for (var i=0; i <  pluginArr.length; i++){
    //     for (var j=0; j< mimeTypeArr.length; j++){
    //       for(var t=0; t < mimeTypeArr.length; t++){
    //         if (navigator.plugins[i][t] && navigator.plugins[i][t]['type'] == mimeTypeArr[j]['type']){
    //           pluginArr[i][t] = mimeTypeArr[j];
    //           mimeTypeArr[j]['enabledPlugin'] = pluginArr[i];
    //           pluginArr[i][mimeTypeArr[j]['type']] = mimeTypeArr[j];
    //         }
    //       }
    //     }
    //   }\n`
    //   propCode += `collectedProp[count] = {'navigator.plugins': pluginArr};\n   count += 1;\n`;
    //   propCode += `collectedProp[count] = {'navigator.mimeTypes': mimeTypeArr};\n   count += 1;\n`;
    // }
    propTrace.forEach(item => {
      //skip plugins and mimeTypes
      for (let [key, value] of Object.entries(item)) {
        if ((['mimeTypes', 'plugins'].some(word => value.includes(word)))){
          continue;
        }
        if (key.includes('MediaDevices')){
          propCode += `navigator.mediaDevices.enumerateDevices().then(function (devices){var result = [];\n
            devices.forEach(function(device){
              aDevice = {};
              aDevice['deviceID']=device.deviceId;
              aDevice['kind'] = device.kind;
              aDevice['label'] = device.label;
              aDevice["groupId"] = device.groupId;
              mediaDevices.push(aDevice);
            })
          });\n`;
          continue;
        }
        if (key.includes('Navigator')){
          //extract navigator properties using extractNavigator
          continue;
        }
        else if (key.includes('Screen')){
          key = 'screen';
        }
        else if (key.includes('Window')){
          key = 'window';
        }
        else if (key.includes('Date')){
          key = 'new Date()';
          value = `${value}()`
        }
        propCode += `result = ${key}.${value};\n`;
        propCode += `collectedProp["${value}"] = result;\n`;
      }
    });
    propCode += `console.log('basics--', collectedProp);\n`
    return propCode
  }


  const screenProps = ["availHeight", "availLeft", "availTop", "availWidth", "colorDepth", "height", "orientation", "pixelDepth", "width"];
  const navigatorProps = ["vendorSub", "productSub", "vendor", "maxTouchPoints", "hardwareConcurrency",
  "appCodeName", "platform", "product", "appVersion", "userAgent", "msMaxTouchPoints", "msDoNotTrack",
  "geolocation", "mediaCapabilities", "connection", "plugins", "mimeTypes", "webkitTemporaryStorage",
  "webkitPersistentStorage",  "sendBeacon", "getGamepads", "vibrate", "userActivation", "mediaSession",
  "permissions", "clipboard", "credentials", "keyboard", "locks", "storage", "presentation",
  "usb",  "requestMediaKeySystemAccess", "getUserMedia", "webkitGetUserMedia", "registerProtocolHandler",
  "unregisterProtocolHandler", "requestMIDIAccess", "deviceMemory", "userLanguage", "buildID", "onLine"]
  const windowProps = ["indexedDB", "doNotTrack", "ActiveXObject", "performance",
       "devicePixelRatio", "Intl.DateTimeFormat().resolvedOptions().timeZone", "openDatabase",
      "sessionStorage", "swfobject", "AudioContext", "webkitAudioContext", "AudioNode", "locationbar", "menubar", "personalbar",
      "statusbar", "toolbar", "outerWidth", "outerHeight", "innerHeight", "innerWidth", "isSecureContext", "history"];
//Performance.navigation
  traceProperties(screen, screenProps);
  traceProperties(navigator, navigatorProps);
  traceProperties(window, windowProps);

//--------------------------------------------TIMEZONE------------------------------------------

  /**
  * detect API callss
  * @param  {object}  date
  * @param  {string}  API
  * @return {string/integer} return value of the API call
  */

  var traceMethods = function(obj, propKey){
    apiReturn = obj[propKey];
    Object.defineProperty(obj, propKey,{
      get:function(){
        propTrace.push({[obj.constructor.name]: propKey});
        return apiReturn;
      }
      })
  }(Date.prototype, 'getTimezoneOffset');

//--------------------------------------------ENUMRATEDEVICES----------------------------------------
  /**
  * detect enumerateDevices
  * @return {string/integer} enumrateDevices promise
  */
  const tracePromise = function(){
    const devicePromise = navigator.mediaDevices.enumerateDevices();
    Object.defineProperty(MediaDevices.prototype, 'enumerateDevices',{
      "value": () => {
        propTrace.push({[MediaDevices.prototype.constructor.name]: 'enumerateDevices'});
        return devicePromise;
      }
    })
  }();


  //--------------------------------------------JS FONTS----------------------------------------

  /**
  * detect access to offsetWidth and offsetHeigth for potential JS font fingerprinting
  * record font-families
  */
  const traceSize = function(){
    Object.defineProperty(HTMLSpanElement.prototype, 'offsetWidth', {
      "get": function(){
        fonts.push(this.style.fontFamily.split(",")[0]);
        return this.getBoundingClientRect().width;
      }
    })
    Object.defineProperty(HTMLSpanElement.prototype, 'offsetHeight', {
      "get": function(){
        fonts.push(this.style.fontFamily.split(",")[0]);
        //fonts.push({'prop': 'offsetHeight', 'fontFamily': this.style.fontFamily, 'fontSize': this.style.fontSize, 'textContent': this.textContent});
        return this.getBoundingClientRect().height;
      }
    })
  }

  traceSize();

  //we cannot simply record width and height since they are affected by page styling.
  function generateFontsCode(fonts){
    //remove duplicate font-families
    let uniqfonts = [...new Set(fonts)];
    console.log('fonts--', uniqfonts);
    uniqfonts = uniqfonts.join();
    let fontsCode = `fonts='${uniqfonts}'; fonts = fonts.split(",");\n
    console.log(fonts);\n`
    if(fonts.length){
      fontsCode +=  `var baseFonts = ['serif', 'sans-serif', 'monospace'];
      var testSize = '72px';
      var testChar = 'A';
      var h = document.getElementById('font');
      var s = document.createElement('span');
      s.style.fontSize = testSize;
      s.innerText = testChar;
      var defaultFonts = {};\n
  
      for (var indexBaseFonts in baseFonts) {
        var baseFont = baseFonts[indexBaseFonts];
        s.style.fontFamily = baseFont;\n

        if (h) {
          h.appendChild(s);
          defaultFonts[baseFont] = {};
          defaultFonts[baseFont]['offsetWidth'] = s.offsetWidth;
          defaultFonts[baseFont]['offsetHeight'] = s.offsetHeight;
          h.removeChild(s);
        }
      }
  
      fontsDetected = {};\n
      for (var indexFont in fonts) {
        var font = fonts[indexFont];
        if(baseFonts.includes(font.toLowerCase())){
          continue;
        }
        var detected = false;
        if(typeof font == 'string'){
          var fontStyle = font;
        }else{
          var fontStyle = '"' + font + '"';
        }
        for (var _indexBaseFonts in baseFonts) {
          var _baseFont = baseFonts[_indexBaseFonts];
          s.style.fontFamily = fontStyle + ',' + _baseFont; // name of the font along with the base font for fallback.
  
          if (h) {
            h.appendChild(s);
            var match = s.offsetWidth != defaultFonts[_baseFont]['offsetWidth'] || s.offsetHeight != defaultFonts[_baseFont]['offsetHeight'];
            h.removeChild(s);
            detected = detected || match;
          }
        }
        fontsDetected[font] = detected;
      }\n`;
      }
      fontsCode += `console.log('fonts--', fontsDetected);\n`
    return fontsCode;
    }

//--------------------------------------------CANVAS/WEBGL----------------------------------------

 // detect canvas styles and calls
 let canvasTrace = [];
 let ctxStylesArr = [];
 let canvasStylesArr = [];
 let ifCanvasFP = 0;
 let webglObj = [];
 let saveWebglObjs = [];
 let orderNum = 0;
 let returnNameArr = [];
 let errorTrace = [];

 /**
  * get CanvasRenderingContext2D styles
  * @param  {CanvasRenderingContext2D object}
  * @return {object}       style properties
  */
 var ctxStyles = function(obj){
   styles = {'shadowColor': obj.shadowColor, 'strokeStyle': obj.strokeStyle, 'shadowBlur': obj.shadowBlur, 'shadowOffsetX': obj.shadowOffsetX,
   'textBaseline': obj.textBaseline, 'fillStyle': obj.fillStyle, 'font': obj.font, 'globalCompositeOperation': obj.globalCompositeOperation,
   'shadowOffsetY': obj.shadowOffsetY, 'lineCap': obj.lineCap, 'lineJoin': obj.lineJoin, 'lineWidth': obj.lineWidth, 'miterLimit':obj.miterLimit,
   'textAlign': obj.textAlign, 'globalAlpha': obj.globalAlpha, 'globalCompositeOperation': obj.globalCompositeOperation};
   return styles;
 }

 /**
  * get HTMLCanvasElement width, height, and display styles
  * @param  {HTMLCanvasElement object}
  * @return {object}      style properties
  */
 var canvasStyles = function(obj){
   styles = {}
   if (obj.width != undefined)
     styles['width'] =  obj.width;
   if (obj.height != undefined)
     styles['height'] =  obj.height;
   if (obj.style.display != undefined)
     styles['display'] = obj.style.display;
   return styles
 }

 /**
  * compare 2 style objects
  * @param  {object}     first styles
  * @param  {object}     second styles
  * @return {object}     different styles
  */
 function diffStyles(newStyles, styleArr){
     var diff = {};
     for (var i in newStyles)
     {
       if(newStyles[i]!=styleArr[styleArr.length-1][i]){
         diff[i]=newStyles[i];
       }
     }
     return diff;

 }

 /**
  * record when a canvas element is created
  * @param  {object}
  * @return {object}
  */
 let originalCall = document.createElement;
 Object.defineProperty(document, 'createElement', {
   "value": function() {
       if(arguments[0] == 'canvas'){
         canvasTrace.push({'createElement': 'canvas'});
         canvasTrace.push({'canvasStyles': canvasStyles(originalCall.apply(this, arguments))});
       }
       //error fingerprinting by creating Dialog Helper Object
       if(arguments[0].includes('3050f819-98b5-11cf-bb82-00aa00bdce0b')){
         errorTrace.push('true');
       }
       return originalCall.apply(this, arguments);
   }})


 /**
  * convert special characters, such as emoji to utf16
  * @param  {decimal}
  * @return {utf16}
  */
 function toUTF16(codePoint) {
   var TEN_BITS = parseInt('1111111111', 2);
   function u(codeUnit) {
     return '\\u'+codeUnit.toString(16).toUpperCase();
   }

   if (codePoint <= 0xFFFF) {
     return u(codePoint);
   }
   codePoint -= 0x10000;

   // Shift right to get to most significant 10 bits
   var leadSurrogate = 0xD800 + (codePoint >> 10);

   // Mask to get least significant 10 bits
   var tailSurrogate = 0xDC00 + (codePoint & TEN_BITS);
 
   return u(leadSurrogate) + u(tailSurrogate);
 }
 /**
  * add canvas APIs and styles to an array
  * @param  {object}
  * @param  {array}
  * @return {object}
  */
 var traceCanvas = function(obj, propKeys){
   propKeys.forEach(function (prop){
   var propOriginal = obj[prop];
   Object.defineProperty(obj, prop, {
     "value": function() {
       var argus = [];
       var result = propOriginal.apply(this, arguments);
       if(prop == 'fillText'){
         var textStr = arguments[0];
         var newText = '';
         for(var a = 0; a < textStr.length; a++){
           var charDecimal = textStr[a].codePointAt(0);
           //convert special characters to UTF16
           if(charDecimal > 255){
             var charUtf16 = toUTF16(charDecimal);
             newText += charUtf16;
             continue;
           }
           newText += textStr[a];
         }
         arguments[0] = newText;
       }
       //push arguments to an array
       for(var each in arguments){
         argus.push(arguments[each]);
       }

       if (obj == HTMLCanvasElement.prototype){
         var newCanvasStyles = canvasStyles(this);
         if (prop == 'getContext' && argus.includes('2d')){
           //reset ctx styles when a new CanvasRenderingContext2D is created
           ctxStylesArr.push(ctxStyles(result));
         }
       }
       else if (obj == CanvasRenderingContext2D.prototype){
         var newCanvasStyles = canvasStyles(this.canvas);
       }

       if(obj != WebGLRenderingContext.prototype){
         //record changes in HTMLCanvasElement styles
         if(canvasStylesArr.length > 0){
           var diffCanvasStyles = diffStyles(newCanvasStyles, canvasStylesArr);
           if(Object.keys(diffCanvasStyles).length > 0){
             canvasTrace.push({'canvasStyles': diffCanvasStyles});
           }
         }
         else {
           canvasTrace.push({'canvasStyles': newCanvasStyles});
         }
         canvasStylesArr.push(newCanvasStyles);
       }

       //record changes in CanvasRenderingContext2D styles
       if (obj == CanvasRenderingContext2D.prototype){
         var newCtxStyles = ctxStyles(this);
         if(ctxStylesArr.length > 0){
           var diffCtxStyles = diffStyles(newCtxStyles, ctxStylesArr);
           if(Object.keys(diffCtxStyles).length > 0){
             canvasTrace.push({'ctxStyles': diffCtxStyles});
           }
         }
         else{
           canvasTrace.push({'ctxStyles': newCtxStyles});
         }
         ctxStylesArr.push(newCtxStyles);
       }
       if(result != undefined)
         var returnObjStr = result.constructor.toString();
       if ('object' == typeof result && obj == WebGLRenderingContext.prototype && !returnObjStr.includes('WebGLRenderingContext')){
         canvasTrace.push({[prop]: argus, 'return': result, [obj]: 1});
       }
       else{
         canvasTrace.push({[prop]: argus, [obj]: 1});
       }

       //output canvas/webGL fingeprint APIs
       if(prop == "toDataURL" || prop == "getImageData" || prop == 'getParameter'|| prop == 'getSupportedExtensions'){
         ifCanvasFP = 1;
        //console.log(prop, '--', this,  'argu-', arguments, 'result-', propOriginal.apply(this, arguments));
       }
       else{
         //console.log(prop, '--', this,  'argu-', arguments, 'result-', propOriginal.apply(this, arguments));
       }
       return result;
       }
     })
   })
 }

 //call traceCanvas functions
 traceCanvas(HTMLCanvasElement.prototype, ['toDataURL', 'getContext']);
 traceCanvas(CanvasRenderingContext2D.prototype, ['rect', 'createLinearGradient', 'createPattern', 'fillRect',
 'strokeRect', 'clearRect', 'fill', 'stroke', 'beginPath', 'moveTo', 'closePath', 'lineTo', 'clip', 'quadraticCurveTo',
 'bezierCurveTo', 'arc', 'arcTo', 'isPointInPath', 'scale', 'rotate', 'translate', 'transform', 'setTransform', 'fillText',
 'strokeText', 'measureText', 'drawImage', 'createImageData', 'getImageData', 'putImageData',
 'createRadialGradient']); //'save', 'restore',
 traceCanvas(WebGLRenderingContext.prototype, ['getContextAttributes', 'isContextLost', 'makeXRCompatible', 'scissor', 'viewport',
 'activeTexture', 'blendColor', 'blendEquation', 'blendEquationSeparate', 'blendFunc', 'blendFuncSeparate', 'clearColor',
 'clearDepth', 'clearStencil', 'colorMask', 'cullFace', 'depthFunc', 'depthMask', 'depthRange', 'disable', 'enable', 'frontFace',
 'getParameter', 'getError', 'hint', 'isEnabled', 'lineWidth', 'pixelStorei', 'polygonOffset', 'sampleCoverage', 'stencilFunc',
 'stencilFuncSeparate', 'stencilMask', 'stencilMaskSeparate', 'stencilOp', 'stencilOpSeparate', 'bindBuffer', 'bufferData', 'bufferSubData',
 'createBuffer', 'deleteBuffer', 'getBufferParameter', 'isBuffer', 'bindFramebuffer', 'checkFramebufferStatus', 'createFramebuffer',
 'deleteFramebuffer', 'framebufferRenderbuffer', 'framebufferTexture2D', 'getFramebufferAttachmentParameter', 'isFramebuffer',
 'readPixels', 'bindRenderbuffer', 'createRenderbuffer', 'deleteRenderbuffer', 'getRenderbufferParameter', 'isRenderbuffer',
 'renderbufferStorage', 'bindTexture', 'compressedTexImage2D', 'compressedTexSubImage2D', 'copyTexImage2D', 'copyTexSubImage2D',
 'createTexture', 'deleteTexture', 'generateMipmap', 'getTexParameter', 'isTexture', 'texImage2D', 'texSubImage2D', 'texParameterf',
 'texParameteri', 'attachShader', 'bindAttribLocation', 'compileShader', 'createProgram', 'createShader', 'deleteProgram', 'deleteShader',
 'detachShader', 'getAttachedShaders', 'getProgramParameter', 'getProgramInfoLog', 'getShaderParameter', 'getShaderPrecisionFormat',
 'getShaderInfoLog', 'getShaderSource', 'isProgram', 'isShader', 'linkProgram', 'shaderSource', 'useProgram', 'validateProgram',
 'disableVertexAttribArray', 'enableVertexAttribArray', 'getActiveAttrib', 'getActiveUniform', 'getAttribLocation', 'getUniform',
 'getUniformLocation', 'getVertexAttrib', 'getVertexAttribOffset','vertexAttribPointer', 'clear', 'drawArrays', 'drawElements',
 'finish', 'flush', 'getSupportedExtensions', 'getExtension','uniform1f', 'uniform2f', 'uniform3f', 'uniform4f']);
 //'uniform[1234][fi][v]', 'uniformMatrix[234]fv', 'vertexAttrib[1234]f[v]'
 
 /**
  * detect if there is any canvas fingerprint API
  * @param  {object}
  * @return {boolean}
  */
 function ifCanvasFpCall(obj){
   canvasFpCalls = ['isPointInPath', 'getImageData', 'toDataURL'];
   if (canvasFpCalls.some(item => obj.hasOwnProperty(item))){
     return true;
   }
   return false;
 }

 /**
  * detect if there is any webGL fingerprint API
  * @param  {object}
  * @return {boolean}
  */
 function ifWebGLFpCall(obj){
   webGLFpCalls = ['getSupportedExtensions', 'getParameter', 'getShaderPrecisionFormat', 'getExtension', 'getShaderPrecisionFormat'];
   if (webGLFpCalls.some(item => obj.hasOwnProperty(item))){
     return true;
   }
   return false;
 }

  /**
  * compare 2 objects
  * @param  {object}
  * @return {boolean}
  */
  function isEquivalent(a, b) {
   // Create arrays of property names
    var aProps = Object.getOwnPropertyNames(a);
    var bProps = Object.getOwnPropertyNames(b);

    // If number of properties is different,
    // objects are not equivalent
    if (aProps.length != bProps.length) {
       return false;
    }

    for (var i = 0; i < aProps.length; i++) {
       var propName = aProps[i];
       if(typeof a[propName] == 'object' && typeof b[propName] == 'object'){
         //deal with nested objects
             isEquivalent(a[propName], b[propName]);
      }
       // If values of same property are not equal,
       // objects are not equivalent
      else if (a[propName] !== b[propName]) {
           return false;
       }
    }
    // If we made it this far, objects
    // are considered equivalent
    return true;
  }

  /**
  * if any argument is object, we need to create this object before passing it to API.
  * @param  {object}
  * @return {string/boolean} if object-type argument is found, return a line of code to create this object. Otherwise, return false.
  */
  function verifyArgu(item){
    for(var j=0; j < Object.values(item)[0].length; j++){
      var argument = Object.values(item)[0][j];
      if(typeof argument == 'object'){
        var objName = argument.constructor.toString().split(' ')[1].replace('()', '');
        saveNameArr = [];
        for(var i = saveWebglObjs.length-1; i>=0; i--){
          var saveName = saveWebglObjs[i].constructor.toString().split(' ')[1].replace('()', '');
          saveNameArr.push(saveName);
        }
        if(!saveNameArr.includes(objName)){
          var args = Array.prototype.slice.call(argument);
          var newArgu = args.join();
          saveWebglObjs.push(argument);
          var returnName = `${objName}_${orderNum}`;
          returnNameArr.push(returnName);
          orderNum += 1;
          if(objName == 'HTMLImageElement'){
            return `var ${returnName} = new Image();\n`;
          }
          return `var ${returnName} = new ${objName}([${newArgu}])\n`;
        }
      }
    }
    return false;
  }
 
  /**
  * generate the code for passing arguments.
  * compare the current line of code to last one. If they are identical, arguments of same type are different.
  * @param  {object}   cureent item
  * @param  {object}   last item
  * @return {string}
  */
  function addArgu(item, lastItem){
    var flag = 0;
    var ifFetch = 0;
    if(isEquivalent(item, lastItem)){
      flag = 1;
    }
    var addCode = '';
    for(var j=0; j < Object.values(item)[0].length; j++){
      var argument = Object.values(item)[0][j];
      if(typeof argument == 'string'){
        addCode += `"${argument}"`;
      }
      else if(typeof argument == 'object'){
        var objName = argument.constructor.toString().split(' ')[1].replace('()', '');
        for(var i = saveWebglObjs.length-1; i>=0; i--){
          var saveName = saveWebglObjs[i].constructor.toString().split(' ')[1].replace('()', '');
          if(objName == saveName){
            if(isEquivalent(argument, saveWebglObjs[i])){
              if(!flag){
                addCode += `${returnNameArr[i]}`;
                break;
              }
              else{
                if(i>=1){
                  for(var k=i-1; k>=0; k--){
                    var saveName = saveWebglObjs[k].constructor.toString().split(' ')[1].replace('()', '');
                    if(objName == saveName){
                      addCode += `${returnNameArr[k]}`;
                      flag = 0;
                      ifFetch = 1;
                      break
                    }
                  }
                }
                else if (i<1){
                  addCode += `${returnNameArr[i]}`;
                  continue;
                }
                if(flag){
                  addCode += `${returnNameArr[i]}`;
                }
              }
            }
            else{
              console.log('object not equal');
            }
          }
          if(ifFetch){
            break;
          }
        }
      }
      else if(typeof argument == undefined){
        addCode += `undefined`;
      }
      else
        addCode += `${argument}`;
      if(j != Object.values(item)[0].length - 1){
        addCode += `, `;
      }
    }
    addCode += `)`;
    return addCode;
  }

  /**
    * genrate JavaScript code for Canvas and WebGL fingerprinting
    * @param  {object}  it records execution and styling changes
    * @return {string}  JS code
    */
  function generateCanvasCode(fpJson){
    ctxStylesFlag = 0;
    var canvasCode = `canvasFP = function(){\n let collectedCanvas = {};\nlet canvasCount = 0;\nlet resultObj={}\n let result=''; let canvas; let lastProperty;\n`;
    var canvasName = 'other';
    var lastItem = {};
    flag = 0;
    fpJson.forEach(item => {
      var checkArgu = verifyArgu(item);
      if(checkArgu){
        canvasCode += checkArgu;
      }
      //assign the object name based on the object type
      if ('toDataURL' in item && canvasName == 'gl') {
        canvasName = 'gl.canvas';
      }
      else if ('[object HTMLCanvasElement]' in item){
        canvasName = 'canvas';
      }
      else if ('[object CanvasRenderingContext2D]' in item){
        canvasName = 'ctx';
      }
      else if ('[object WebGLRenderingContext]' in item){
        canvasName = 'gl';
      }

      if ('createElement' in item){
        canvasCode += `canvas = document.createElement("canvas");\n`;
      }
      else if ('canvasStyles' in item){
        if (item['canvasStyles']['width'] != undefined)
          canvasCode += `canvas.width = ${item['canvasStyles']['width']};\n`;
        if (item['canvasStyles']['height'] != undefined)
          canvasCode += `canvas.height = ${item['canvasStyles']['height']};\n`;
        if (item['canvasStyles']['display'] != undefined)
          canvasCode += `canvas.style.display = "${item['canvasStyles']['display']}";\n`;
      }
      else if ('getContext' in item){
        var contextArgu = item['getContext'][0];
        if (contextArgu == '2d'){
          canvasName = 'ctx';
          ctxStylesFlag = 1; //new ctx element
        }
        else if (['webgl', 'experimental-webg', 'webgl2'].some(word => contextArgu == word))
          // contextArgu == 'webgl' || contextArgu == 'experimental-webg' || contextArgu == 'webgl2')
        canvasName = 'gl';
        canvasCode += `var ${canvasName} = canvas.getContext("${contextArgu}");\n`;
      }
      else if('ctxStyles' in item ){ //no need to generate code for default styling
        styleObj = item['ctxStyles'];
        for (var [key, value] of Object.entries(styleObj)) {
          canvasCode += `${canvasName}.${key} = "${value}";\n`;
        }
      }
      //APIs that return object
      else if('return' in item){
        if(!ifWebGLFpCall(item)){
          var returnName = `${item['return'].constructor.toString().split(' ')[1].replace('()', '')}_${orderNum}`;
          saveWebglObjs.push(item['return']);
          returnNameArr.push(returnName);
          orderNum += 1;
          canvasCode += `let ${returnName} = ${canvasName}.${Object.keys(item)[0]}(${addArgu(item, lastItem)};\n`;
        }
        //FP APIs, such as getShaderPrecisionFormat and getExtension, return an object
        //add the code to show the object entries
        else{
          extraCode = `resultObj = ${canvasName}.${Object.keys(item)[0]}(` + addArgu(item, lastItem) + `;\n
          lastProperty = resultObj[Object.keys(resultObj)[Object.keys(resultObj).length - 1]];\n`;
          extraCode += `for (lastProperty in resultObj);\n`
          extraCode += `result = '{';\n`
          extraCode += `for (const property in resultObj) {\n  result += (property + ': ' + resultObj[property]);\n`
          extraCode += `  if (property != lastProperty) result += ', ';\n`
          extraCode += `}\nresult += '}';\n`
          canvasCode += extraCode;
          canvasCode += `collectedCanvas[canvasCount] = {'${canvasName}.${Object.keys(item)[0]}(${addArgu(item, lastItem)}': result};\n canvasCount+=1;\n`;
          }
        }
      else{
        if (ifCanvasFpCall(item) || ifWebGLFpCall(item)){
          canvasCode += `collectedCanvas[canvasCount] = {'${canvasName}.${Object.keys(item)[0]}(${addArgu(item, lastItem)}': `;
        }
        canvasCode += `${canvasName}.${Object.keys(item)[0]}(`;
        canvasCode += addArgu(item, lastItem);
        if (ifCanvasFpCall(item) || ifWebGLFpCall(item)){
          canvasCode += `};\n canvasCount += 1;\n`;
        }
        else
          canvasCode += `;\n`;
      }
    lastItem = item;
    });
    canvasCode += `console.log('canvas--', collectedCanvas);\n
      for(let k in collectedCanvas){
        if(Object.keys(collectedCanvas[k])[0].includes('toDataURL')){
          collectedImg.push(Object.values(collectedCanvas[k])[0]);
        }
      }
      return collectedImg;
    `

    // canvasCode += `}; collectedImg = canvasFP();`
    canvasCode += `}();`
    return canvasCode;
    }

    //--------------------------------------------AUDIO----------------------------------------
    /**
    * detect audio fingeprinting
    * @param  {object}  audio objects
    * @param  {array}   properties, methods
    * @return {object}
    */
    audioTrace = [];
    oscillatorIndex = 0;
    const traceAudio = function(obj, propKeys){
      propKeys.forEach(function (prop){
        let propOriginal = obj[prop];
        Object.defineProperty(obj, prop, {
          "value": function() {
            try{
              let argus = [];
              let result = propOriginal.apply(this, arguments);
              //push arguments to an array
              for(let each in arguments){
                argus.push(arguments[each]);
              }
              //console.log('audio--', prop, 'this--', this, 'argu--', argus, 'result--', result)
              if(prop == 'createOscillator'){
                audioTrace.push({'AudioParameters': [this.destination.maxChannelCount, this.length, this.sampleRate]})
                oscillatorIndex = audioTrace.length;
              }
              if(prop == 'connect' && obj == OscillatorNode.prototype){
                audioTrace.splice(oscillatorIndex+1, 0, {'oscillatorType': this.type});
              }
              if(result != undefined){
                let returnObjStr = result.constructor.toString();
              }
              else{
                let returnObjStr = 'undefined';
              }
              if(argus.length > 0)
                audioTrace.push({[obj.constructor.name]: prop, 'arguments': argus, 'return': returnObjStr});
              else
                audioTrace.push({[obj.constructor.name]: prop,'return': returnObjStr})
              return result;
            }catch(error){
              console.log(error);
            }
          }
      })
    })
  }


  // traceAudio(BaseAudioContext.prototype, ['createOscillator', 'createDynamicsCompressor']);
  // traceAudio(OfflineAudioContext.prototype, ['startRendering']);
  // traceAudio(OscillatorNode.prototype, ['connect', 'start', 'disconnect']);
  // traceAudio(AudioParam.prototype, ['setValueAtTime']);
  // traceAudio(AudioBuffer.prototype, ['getChannelData']);
  // traceAudio(DynamicsCompressorNode.prototype, ['connect', 'disconnect']);

  function generateAudioCode(audioTrace){
    let audioCode = `let AudioContext = window.OfflineAudioContext || window.webkitOfflineAudioContext;\n`;
    flag = 0;
    audioTrace.forEach(item => {
      // create AudioContext
      audioValue = Object.values(item)[0];
      if('AudioParameters' in item){
        audioCode += `new AudioContext(${item['AudioParameters'][0]}, ${item['AudioParameters'][1]}, ${item['AudioParameters'][2]}})\n`;
      }
      if('createOscillator' == audioValue){
        audioCode += `var oscillator = context.createOscillator()\n`;
      }
      if('oscillatorType' in item){
        audioCode += ` oscillator.type = ${item['oscillatorType']}\n`;
      }
      if('setValueAtTime' == audioValue){
        audioCode += `oscillator.frequency.setValueAtTime(${item['arguments'][0]}, ${item['arguments'][1]});\n`;
      }
      if('createDynamicsCompressor' == audioValue){
        audioCode += `var compressor = context.createDynamicsCompressor()\n`;
      }
      if('connect' == audioValue){
        if('OscillatorNode' in item){
          audioCode += `oscillator.connect(compressor)\n`;
        }
        else if (item['arguments'].constructor.toString == 'AudioDestinationNode'){
          audioCode += `compressor.connect(context.destination)\n`;
        }
      }
      if('start' == audioValue){
        audioCode += ` oscillator.start(${item['arguments'][0]});\n`
      }
      if('startRenderint' == audioValue){
        audioCode += `context.startRendering()\n`
      }
      if('getChannelData' == audioValue){
        audioCode += `context.oncomplete = function(event){`
        audioCode += `event.renderedBuffer.getChannelData(${item['arguments'][0]})\n`;
      }
      if('disconnect' == audioValue){
        if('OscillatorNode' in item){
          audioCode += `oscillator.disconnect();\n`;
        }
        else{
          audioCode += `compressor.disconnect();\n`;
          //oncomplete function closes here
          audioCode += `}\n`
        }
      }

    })
    return audioCode;
  }
    //--------------------------------------------CANPLAYTYPE----------------------------------------
    /**
    * detect supported media formats fingerprinting
    * record audio/video formats in order
    */
    let canplaytypeTrace = [];
    const traceCanPlayType = function(obj, propKeys){
      let canplaytypeProp = HTMLMediaElement.prototype.canPlayType;
        Object.defineProperty(HTMLMediaElement.prototype, 'canPlayType', {
            value: function(){
              canplaytypeTrace.push(arguments[0]);
              return canplaytypeProp.apply(this, arguments);
            }
        })
    }
    traceCanPlayType();
    function generateCanplaytypeCode(canplaytypeTrace){
      //use uncommon separator
      canplaytypeTrace = `${canplaytypeTrace.join('^')}`;
      let canplayCode = `let allFormats = [];
        canplayTrace = '${canplaytypeTrace}';
        function getMediaFormats(mediaTrace){
          let mediaFormats = {};
          const formatNames = mediaTrace.split("^");;
          console.log('mediaformats--', formatNames);
          const element = document.createElement('audio');
          try {
            formatNames.forEach(function (format) {
              mediaFormats[format] = !!element.canPlayType && element.canPlayType(format);
            });
          }catch(e){}
          return Object.values(mediaFormats);
      };\n`;
      if(canplaytypeTrace.length > 0){
        canplayCode += `allFormatResults = allFormatResults.concat(getMediaFormats(canplayTrace));\n`
      }
      return canplayCode;
  }
  //--------------------------------------------toString----------------------------------------
  /**
   * detect toString() spoofing detection
   * the function is for detection only, no need to generate fp code, since expected return value is fixed
   * e.g., 'function enumerateDevices() { [native code] }'
  */
  //issue modified function name is "value"
  let tostringTrace = [];
  //modified function name does not include "native"
  const traceToString = function(){
    tostringProp = Function.prototype.toString;
    Object.defineProperty(Function.prototype, 'toString', {
      value:function(){
        if (!tostringProp.apply(this).includes('native')){
          tostringTrace.push('true');
        }
        return tostringProp.apply(this);
      }
    })
  }();

  const generateToStringCode = function(tostringTrace){
    tostringCode = '';
    if(tostringTrace.length > 0){
      tostringCode = `tostringFlag = 1;\n`
    }
    return tostringCode;
  }

  /**
   * detect error fingerprinting using Dialog Helper Object
   */
  const generateErrorCode = function(){
    let errorCode = `try{
      let c = document.createElement('<object id="dialogHelperId" classid="clsid:3050f819-98b5-11cf-bb82-00aa00bdce0b" width="0" height="0"></object>')
    }catch(error){
      console.log(error.toString());
      errorMessage.push(error.toString());\n
    }
    `;
    return errorCode;
  }


  /**
   * send generated code to content js
   * @param  {string}
   * @return {}
   */
  function sendCode(Code){
      if(Code){
        window.postMessage({type:"from_page", Code});
      }
  }

  /**
   * remove duplicate object from array except for fonts offsetWidh and offsetHeight
   * @param  {array}
   * @return {array} filtered array
   */
  function removeDuplicates(arr){
    let seen = [];
    let filteredArr = [];
    arr.forEach(item=>{
      if(!seen.includes(Object.values(item)[0])){
        seen.push(Object.values(item)[0]);
        filteredArr.push(item);
      }
    })
    return filteredArr;
  }


  /**
   * generate code when fingeprinting detected
   * @param  {array}
   * @param  {int}
   * @return {promise}
   */
  const traces = {'basic': propTrace, 'fonts':fonts, 'canvas': canvasTrace, 'canplaytype': canplaytypeTrace, 'tostring': tostringTrace, 'error': errorTrace};
  const getCode = function(key, trace){
    let jsCode = '';
    return new Promise(resolve =>{
      let k = setInterval(function (){
        if(trace.length > 0)
        {
          clearInterval(k);
          let code = '';
          switch(key){
            case 'basic':{
              trace = removeDuplicates(trace);
              code = generatePropCode(trace);
              console.log('basics--', trace);
              jsCode += code;
            } break;
            case 'fonts':{
              code = generateFontsCode(trace);
              jsCode += code;
            } break;
            case 'canvas':{
              code = generateCanvasCode(trace);
              console.log('canvas--', trace);
              jsCode += code;
            } break;
            case 'canplaytype':{
              code = generateCanplaytypeCode(trace);
              console.log('canplaytype--', trace);
              jsCode += code;
            } break;
            case 'tostring': {
              code = generateToStringCode(trace);
              console.log('tostring--', trace);
              jsCode += code;
            } break;
            case 'error':{
              code = generateErrorCode(trace);
              console.log('error--', trace);
              jsCode += code;
              console.log(code);
            } break;
            case 'audio':{
              let code = generateAudioCode(trace);
              console.log('audio--', audioTrace);
              jsCode += code;
            } break;
            default: return
          }
        }
          resolve(jsCode);
      }, 2000);
    })
  }

  for(const[key,value] of Object.entries(traces)){
    getCode(key, value).then(jsCode => {
      if(value.length > 0){
        let generatedCode = {[key]:jsCode};
        sendCode(generatedCode);
      }
    });
  }

}

//inject the code to the <html> element
 let scriptFP = document.createElement('script');
 scriptFP.textContent = "(" + fpInject + ")()";
 document.documentElement.appendChild(scriptFP);

 //send the required data to the background page
 window.addEventListener("message", function(message){
     if(message.data.type && (message.data.type=="from_page") )
     {
       console.log('send--', message.data);
       chrome.runtime.sendMessage({
         "essential": message.data.Code
       })
     }
 })
