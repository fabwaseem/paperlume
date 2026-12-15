/**
 * Paperlume embed SDK.
 *
 *   <div id="editor" style="height:720px"></div>
 *   <script src="https://your-paperlume.example/paperlume-sdk.js"></script>
 *   <script>
 *     const editor = Paperlume.embed("#editor", {
 *       template: "sale",
 *       fields: { "headline.lead": "Sale ends Friday" },
 *       onExport: ({ dataUrl, filename }) => {},
 *       onSave: ({ design }) => {},
 *     });
 *     editor.exportImage("png", 1600);
 *     editor.open({ template: "editorial" });
 *     editor.getDesign();
 *   </script>
 *
 * The editor runs in an iframe on the Paperlume origin. Messages are
 * checked against that origin before any callback fires.
 */
;(function () {
  "use strict"
  var script = document.currentScript
  var origin = script ? new URL(script.src).origin : location.origin

  function embed(target, options) {
    options = options || {}
    var host = typeof target === "string" ? document.querySelector(target) : target
    if (!host) throw new Error("Paperlume.embed: no element matches " + target)

    var iframe = document.createElement("iframe")
    var params = new URLSearchParams()
    if (options.template) params.set("template", options.template)
    iframe.src = origin + "/embed" + (params.toString() ? "?" + params.toString() : "")
    iframe.title = "Paperlume editor"
    iframe.style.cssText = "border:0;width:100%;height:100%;display:block"
    iframe.allow = "clipboard-write"
    host.appendChild(iframe)

    var ready = false
    var queue = []
    function send(message) {
      var payload = Object.assign({ paperlume: "embed" }, message)
      if (!ready) queue.push(payload)
      else iframe.contentWindow.postMessage(payload, origin)
    }

    function onMessage(event) {
      if (event.origin !== origin || event.source !== iframe.contentWindow) return
      var m = event.data
      if (!m || m.paperlume !== "embed") return
      if (m.type === "ready") {
        ready = true
        if (options.template || options.fields || options.design) {
          iframe.contentWindow.postMessage(
            {
              paperlume: "embed",
              type: "open",
              template: options.template,
              fields: options.fields,
              design: options.design,
            },
            origin,
          )
        }
        queue.splice(0).forEach(function (payload) {
          iframe.contentWindow.postMessage(payload, origin)
        })
        if (options.onReady) options.onReady()
      } else if (m.type === "exported" && options.onExport) {
        options.onExport({ dataUrl: m.dataUrl, filename: m.filename })
      } else if (m.type === "saved" && options.onSave) {
        options.onSave({ design: m.design })
      } else if (m.type === "design" && options.onDesign) {
        options.onDesign({ design: m.design })
      } else if (m.type === "opened" && options.onOpen) {
        options.onOpen({ design: m.design })
      }
    }
    addEventListener("message", onMessage)

    return {
      iframe: iframe,
      open: function (openOptions) {
        send(Object.assign({ type: "open" }, openOptions || {}))
      },
      exportImage: function (format, width) {
        send({ type: "export", format: format || "png", width: width || 1200 })
      },
      getDesign: function () {
        send({ type: "get-design" })
      },
      destroy: function () {
        removeEventListener("message", onMessage)
        iframe.remove()
      },
    }
  }

  window.Paperlume = { embed: embed, origin: origin }
})()
