/**
 * The extension reports fake fingerprinting values 
 */

/**
 * send data to injected code
 * @param  {string}
 * @return {}
 */
function sendData(info){
    if(info){
        window.postMessage({type:"from_page", info});
    }
}

//read fingerprints from json file
const url = chrome.extension.getURL('data.json');
let fingerprints = {};
fetch(url)
    .then((response) => response.json())
    .then((json) => {
            fingerprints = json;
            sendData(fingerprints);
    });

/**
 * inject the function on document-start
 * @param  {}
 * @return {}
 */
const fpInject = function () {
    // spoof window, screen, navigator objects
    // no need to spoof plugins and mimetypes since they are fixed arrays
    function replaceProp(obj, propArr, fakeValues){
        propArr.forEach(prop=>{
            if(prop in fakeValues){
                Object.defineProperty(obj, prop, {
                    value: fakeValues[prop],
                    enumerable: true,
                    configurable: true,
                    writable: true,
                });
            }
        })
    }
    let fingerprints = {};
    let windowProps = ["indexedDB", , "OfflineAudioContext", "ActiveXObject","webkitOfflineAudioContext", "devicePixelRatio", "Intl.DateTimeFormat().resolvedOptions().timeZone", "openDatabase", "swfobject", "AudioContext", "webkitAudioContext", "AudioNode", "locationbar", "menubar", "personalbar", "statusbar", "toolbar", "outerWidth", "outerHeight", "innerHeight", "innerWidth", "isSecureContext", "screenX", "doNotTrack", "devicePixelRatio", "screenX", "screenY", "screenTop", "screenLeft"];
    let screenProps = ["availHeight", "availLeft", "availTop", "availWidth", "colorDepth", "height", "orientation", "pixelDepth", "width"];

    //spoof timezone
    const replaceTimezone = function(fakeTimezone){
        Object.defineProperty(Date.prototype, "getTimezoneOffset",{
          "value":function(){
            return fakeTimezone;
          }
          })
        console.log('spoofed timezone');
    }
    //spoof webGl parameters
    const replaceWebGlParameters = function(fakeWebGlParameters){
        let getparameterProp  = WebGLRenderingContext.prototype.getParameter;
        Object.defineProperty(WebGLRenderingContext.prototype, "getParameter", {
            "value": function() {
                if ( fakeWebGlParameters[arguments[0]] != undefined ){
                    return fakeWebGlParameters[arguments[0]];
                }
                return getparameterProp.apply(this, arguments);
            }
        })
        console.log("spoofed webGL parameters");
    }
    //spoof webGL extensions
    const replaceWebGlExtensions = function(fakeWebGlExtensions){
        Object.defineProperty(WebGLRenderingContext.prototype, "getSupportedExtensions", {
            "value": function() {
               console.log('spoofing webGL parameters');
               return fakeWebGlExtensions;
            }
        })
    }
    // spoof canvas, webGL
    const replaceToDataURL = function(fakeImageData){
        let todataurlProp = HTMLCanvasElement.prototype.toDataURL;
        let countImg = 0;
        Object.defineProperty(HTMLCanvasElement.prototype, "toDataURL", {
                "value": function() {
                    if(countImg < fakeImageData.length){
                        countImg ++;
                        return fakeImageData[countImg-1];
                    }
                    return todataurlProp.apply(this, arguments);
                }
            })
    }
    //spoof JS font
    const replaceSupportedFont = function(fakeFonts){

        Object.defineProperty(HTMLSpanElement.prototype, "offsetWidth", {
            get: function(){
                let fontArr = this.style.fontFamily.split(",");
                //not detected font
                if(fontArr.length == 1){
                    return  this.getBoundingClientRect().width;
                }
                // console.log(fontArr, fontArr[0], fakeFonts[fontArr[0]]);
                if(fakeFonts[fontArr[0]]){
                    //return a different width for supported font
                    return this.getBoundingClientRect().width + 3.3;
                }
                else{
                    //use fallback font
                    this.style.fontFamily = fontArr[1].trim();
                    return  this.getBoundingClientRect().width;
                }
            }
        })
        Object.defineProperty(HTMLSpanElement.prototype, "offsetHeight", {
            get: function(){
                let fontArr = this.style.fontFamily.split(",");
                if(fontArr.length == 1){
                    return  this.getBoundingClientRect().height;
                }
                console.log(fontArr);
                if(fakeFonts[fontArr[0]]){
                    console.log('supported')
                    //return a different width for supported font
                    return this.getBoundingClientRect().height + 3.3;
                }
                else{
                    console.log('unsupported');
                    //use fallback font
                    this.style.fontFamily = fontArr[1].trim();
                    return  this.getBoundingClientRect().height;
                }
            }
        })
    }
    //spoof canvasfont
    const replaceMeasureText = function(fakeCanvasFont){
        let countCanvasFont = 0;
        let measuretextProp = CanvasRenderingContext2D.prototype.measureText;
        Object.defineProperty(CanvasRenderingContext2D.prototype, "measureText", {
            "value": function(){
                if(countCanvasFont < fakeCanvasFont.length){
                    countCanvasFont ++;
                    return fakeCanvasFont[countCanvasFont-1];
                }
                return measuretextProp.apply(this);
            }
        })
        console.log('spoofed canvas fonts');
    }
    // spoof supported media formats
    const replaceCanPlayType = function(fakeTypes){
        let countCanPlay = 0;
        let canplaytypeProp = HTMLMediaElement.prototype.canPlayType;
        Object.defineProperty(HTMLMediaElement.prototype, "canPlayType", {
            value: function(){
                if(countCanPlay < fakeTypes.length){
                    countCanPlay ++;
                    return fakeTypes[countCanPlay-1];
                }
                return canplaytypeProp.apply(this, arguments);
            }
        })
        console.log('spoofed supported media formats');
    }

    //spoof battery status
    const replaceBattery = function(fakeBattery){
        const batteryPromise = new Promise((resolve, reject) => {
            const battery = fakeBattery;
            resolve(battery);
            reject(errorObject);
          });
        Object.defineProperty(navigator, "getBattery",{
            "value": function(){
                return batteryPromise;
            },
            enumerable: true,
            configurable: true,
            writable: true,
        })
        console.log('spoofed battery status');
    }

    //spoof navigator
    const replaceNavigator = function(fakeNavigator){
        const navigatorProps = Object.keys(fakeNavigator);
        //if the target site fingerprints the number of properties in navigator,
        //we need to delete properties that do not exist on target machine
        for(let prop in navigator){
            if(!navigatorProps.includes(prop)){
              Object.defineProperty(navigator, prop, {
                value: undefined
              })
              console.log("deleted navigator property", prop);
            }
          };
        let navigatorToReplace = [];
        for(let prop in fakeNavigator){
            if(!["function", "object"].some(v => String(fakeNavigator[prop]).includes(v))){
                navigatorToReplace.push(prop);
            }
        }
        replaceProp(navigator, navigatorToReplace, fakeNavigator);
        console.log('spoofed navigater properties', navigatorToReplace);
    }

    //spoof dialogHelper error
    const replaceError = function(fakeError){
        let countError = 0;
        class dialogError extends Error {
            constructor(message) {
              super(message);
              this.name = ''; // (2)
            }
          }
        let originalCall = document.createElement;
        Object.defineProperty(document, 'createElement', {
            "value": function() {
                //error fingerprinting by creating Dialog Helper Object
                if(arguments[0].includes('3050f819-98b5-11cf-bb82-00aa00bdce0b')){
                    if(countError < fakeError.length)
                        {
                            countError ++;
                            throw new dialogError(fakeError[countError-1]);
                        }
                }
                return originalCall.apply(this, arguments);
            }})
        console.log('spoofed dialogHelper Error');
    };

    //spoof enumerateDevices
    const replaceDevices = function(fakeDevices){
        const fakedevicePromise = Promise.resolve(fakeDevices);
        Object.defineProperty(MediaDevices.prototype, 'enumerateDevices',{
            "value": function(){
              return fakedevicePromise;
            }
          })
        console.log('spoofed enumerated devices');
    }

    //evade toString() detection
    //modified function.name would be 'value'
    //supposed to return e.g., 'function enumerateDevices() { [native code] }'
    //const modifiedApi = [Date.prototype.getTimezoneOffset, WebGLRenderingContext.prototype.getSupportedExtensions, HTMLCanvasElement.prototype.toDataURL, CanvasRenderingContext2D.prototype.measureText, HTMLMediaElement.prototype.canPlayType, navigator.getBattery];
    const replaceToString = function(){
      tostringProp = Function.prototype.toString;
      Object.defineProperty(Function.prototype, 'toString', {
        value:function(){
            val = tostringProp.apply(this);
            if (val.includes('fakeTimezone')){
                return 'function getTimezoneOffset() { [native code] }'
            }
            else if (val.includes('fakeWebGlExtensions')){
                return 'function getSupportedExtensions() { [native code] }';
            }
            else if (val.includes('fakeImageData')){
                return 'function toDataURL() { [native code] }';
            }
            else if (val.includes('CanvasFont')){
                return 'function measureText() { [native code] }';
            }
            else if (val.includes('countCanPlay')){
                return 'function canPlayType() { [native code] }';
            }
            else if (val.includes('batteryPromise')){
                return 'function getBattery() { [native code] }';
            }
            return tostringProp.apply(this);
        }
      })
    }();


    //load fingerprints from content script
    window.addEventListener("message", function(message){
        if(message.data.type && (message.data.type == "from_page")){
            fingerprints = message.data.info;
            console.log(`loaded target fingerprints`, fingerprints);
            replaceProp(window, windowProps, fingerprints["basicFP"]);
            replaceProp(screen, screenProps, fingerprints["basicFP"]);
            replaceNavigator(fingerprints["navigator"]);
            // replaceProp(navigator, navigatorProps, fingerprints['basicFP']);
            if("getTimezoneOffset" in fingerprints){
                replaceTimezone(fingerprints["getTimezoneOffset"]);
            }
            if("webGlParameters" in fingerprints){
                replaceWebGlParameters(fingerprints["webGlParameters"]);
            }
            if("webGlExtensions" in fingerprints){
                replaceWebGlExtensions(fingerprints["webGlExtensions"]);
            }
            if("imageData" in fingerprints){
                replaceToDataURL(fingerprints["imageData"]);
            }
            if("jsfonts" in fingerprints){
                replaceSupportedFont(fingerprints["jsfonts"]);
            }
            if("measureText" in fingerprints){
                replaceMeasureText(fingerprints["measureText"]);
            }
            if("canPlayType" in fingerprints){
                replaceCanPlayType(fingerprints["canPlayType"]);
            }
            if("battery" in fingerprints){
                replaceBattery(fingerprints["battery"]);
            }
            if("connection" in fingerprints){
                replaceConnection(fingerprints["connection"]);
            }
            if("error-dialogHelper" in fingerprints){
                replaceError(fingerprints["error-dialogHelper"])
            }
            if("enumerateDevices" in fingerprints){
                replaceDevices(fingerprints["enumerateDevices"])
            }
        }
    })

}

let scriptFP = document.createElement('script');
scriptFP.textContent = "(" + fpInject + ")()";
document.documentElement.appendChild(scriptFP);


