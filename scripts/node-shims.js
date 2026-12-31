// The few browser APIs that SVGLoader and GLTFExporter need when run in Node.
globalThis.DOMParser ??= class {
  parseFromString(text) {
    const make = (nodeName, attrs = {}, childNodes = []) => ({
      nodeType: 1, nodeName, childNodes, style: null,
      hasAttribute: (k) => k in attrs,
      getAttribute: (k) => attrs[k] ?? null,
    });
    const paths = [...text.matchAll(/<path d="([^"]*)"/g)].map(([, d]) => make("path", { d }));
    return { documentElement: make("svg", {}, paths) };
  }
};
globalThis.FileReader ??= class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend?.();
  }
};
