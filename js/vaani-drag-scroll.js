/* VAANI horizontal rail interaction
   Adds mouse drag and wheel-to-horizontal support while retaining native
   touch/trackpad scrolling and normal button clicks. */
(function () {
  'use strict';

  var SELECTOR = '#vaaniMainNav, #view-dashboard .vd-qa, #view-pyq .pv-workspace-nav';
  var attached = new WeakSet();

  function canScroll(element) {
    return element.scrollWidth > element.clientWidth + 3;
  }

  function attach(element) {
    if (!element || attached.has(element)) return;
    attached.add(element);
    element.dataset.dragScrollReady = 'true';

    var pointerId = null;
    var startX = 0;
    var startScrollLeft = 0;
    var dragging = false;
    var suppressClick = false;

    element.addEventListener('wheel', function (event) {
      if (!canScroll(element) || event.ctrlKey) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      var previous = element.scrollLeft;
      element.scrollLeft += event.deltaY;
      if (element.scrollLeft !== previous) event.preventDefault();
    }, { passive: false });

    element.addEventListener('pointerdown', function (event) {
      if (event.pointerType !== 'mouse' || event.button !== 0 || !canScroll(element)) return;
      pointerId = event.pointerId;
      startX = event.clientX;
      startScrollLeft = element.scrollLeft;
      dragging = false;
    });

    element.addEventListener('pointermove', function (event) {
      if (pointerId !== event.pointerId) return;
      var deltaX = event.clientX - startX;
      if (!dragging && Math.abs(deltaX) > 6) {
        dragging = true;
        element.classList.add('is-dragging');
        try { element.setPointerCapture(event.pointerId); } catch (_error) {}
      }
      if (!dragging) return;
      element.scrollLeft = startScrollLeft - deltaX;
      event.preventDefault();
    });

    function finish(event) {
      if (pointerId !== event.pointerId) return;
      if (dragging) {
        suppressClick = true;
        window.setTimeout(function () { suppressClick = false; }, 0);
      }
      pointerId = null;
      dragging = false;
      element.classList.remove('is-dragging');
    }

    element.addEventListener('pointerup', finish);
    element.addEventListener('pointercancel', finish);
    element.addEventListener('lostpointercapture', function () {
      pointerId = null;
      dragging = false;
      element.classList.remove('is-dragging');
    });

    element.addEventListener('click', function (event) {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopPropagation();
      if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
      suppressClick = false;
    }, true);
  }

  function scan(root) {
    if (!root || !root.querySelectorAll) return;
    if (root.matches && root.matches(SELECTOR)) attach(root);
    root.querySelectorAll(SELECTOR).forEach(attach);
  }

  function start() {
    scan(document);
    if (!window.MutationObserver || !document.documentElement) return;
    var observer = new MutationObserver(function (records) {
      records.forEach(function (record) {
        record.addedNodes.forEach(function (node) {
          if (node.nodeType === 1) scan(node);
        });
      });
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
