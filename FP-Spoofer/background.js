//read headers from json file
const url = chrome.extension.getURL('data.json');
let fakeHeaders = {};
fetch(url)
    .then((response) => response.json())
    .then((json) => {
        fakeHeaders = json["headers"];
        chrome.webRequest.onBeforeSendHeaders.addListener(
          replaceHeaders,
          { urls: ['<all_urls>'] },
          ['blocking', 'requestHeaders', "extraHeaders"]
        );
    });

//spoof request header
function replaceHeaders(e) {
  for (let header of e.requestHeaders) {
    if (header.name in fakeHeaders){
      header.value = fakeHeaders[header.name];
    }
  }
  if(!("X-Forwarded-For" in e.requestHeaders)){
    e.requestHeaders.push({
    name: `X-Forwarded-For`,
    value: fakeHeaders["X-Forwarded-For"]
  });
  }
  console.log(e.requestHeaders);
  return {requestHeaders: e.requestHeaders};
}


