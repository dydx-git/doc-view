
(function(l, r) { if (l.getElementById('livereloadscript')) return; r = l.createElement('script'); r.async = 1; r.src = '//' + (window.location.host || 'localhost').split(':')[0] + ':35729/livereload.js?snipver=1'; r.id = 'livereloadscript'; l.getElementsByTagName('head')[0].appendChild(r) })(window.document);
(function () {
    'use strict';

    function noop() { }
    const identity = x => x;
    function assign(tar, src) {
        // @ts-ignore
        for (const k in src)
            tar[k] = src[k];
        return tar;
    }
    function is_promise(value) {
        return value && typeof value === 'object' && typeof value.then === 'function';
    }
    function add_location(element, file, line, column, char) {
        element.__svelte_meta = {
            loc: { file, line, column, char }
        };
    }
    function run(fn) {
        return fn();
    }
    function blank_object() {
        return Object.create(null);
    }
    function run_all(fns) {
        fns.forEach(run);
    }
    function is_function(thing) {
        return typeof thing === 'function';
    }
    function safe_not_equal(a, b) {
        return a != a ? b == b : a !== b || ((a && typeof a === 'object') || typeof a === 'function');
    }
    function validate_store(store, name) {
        if (store != null && typeof store.subscribe !== 'function') {
            throw new Error(`'${name}' is not a store with a 'subscribe' method`);
        }
    }
    function subscribe(store, ...callbacks) {
        if (store == null) {
            return noop;
        }
        const unsub = store.subscribe(...callbacks);
        return unsub.unsubscribe ? () => unsub.unsubscribe() : unsub;
    }
    function get_store_value(store) {
        let value;
        subscribe(store, _ => value = _)();
        return value;
    }
    function component_subscribe(component, store, callback) {
        component.$$.on_destroy.push(subscribe(store, callback));
    }
    function create_slot(definition, ctx, $$scope, fn) {
        if (definition) {
            const slot_ctx = get_slot_context(definition, ctx, $$scope, fn);
            return definition[0](slot_ctx);
        }
    }
    function get_slot_context(definition, ctx, $$scope, fn) {
        return definition[1] && fn
            ? assign($$scope.ctx.slice(), definition[1](fn(ctx)))
            : $$scope.ctx;
    }
    function get_slot_changes(definition, $$scope, dirty, fn) {
        if (definition[2] && fn) {
            const lets = definition[2](fn(dirty));
            if ($$scope.dirty === undefined) {
                return lets;
            }
            if (typeof lets === 'object') {
                const merged = [];
                const len = Math.max($$scope.dirty.length, lets.length);
                for (let i = 0; i < len; i += 1) {
                    merged[i] = $$scope.dirty[i] | lets[i];
                }
                return merged;
            }
            return $$scope.dirty | lets;
        }
        return $$scope.dirty;
    }
    function update_slot(slot, slot_definition, ctx, $$scope, dirty, get_slot_changes_fn, get_slot_context_fn) {
        const slot_changes = get_slot_changes(slot_definition, $$scope, dirty, get_slot_changes_fn);
        if (slot_changes) {
            const slot_context = get_slot_context(slot_definition, ctx, $$scope, get_slot_context_fn);
            slot.p(slot_context, slot_changes);
        }
    }
    function exclude_internal_props(props) {
        const result = {};
        for (const k in props)
            if (k[0] !== '$')
                result[k] = props[k];
        return result;
    }
    function action_destroyer(action_result) {
        return action_result && is_function(action_result.destroy) ? action_result.destroy : noop;
    }

    const is_client = typeof window !== 'undefined';
    let now = is_client
        ? () => window.performance.now()
        : () => Date.now();
    let raf = is_client ? cb => requestAnimationFrame(cb) : noop;

    const tasks = new Set();
    function run_tasks(now) {
        tasks.forEach(task => {
            if (!task.c(now)) {
                tasks.delete(task);
                task.f();
            }
        });
        if (tasks.size !== 0)
            raf(run_tasks);
    }
    /**
     * Creates a new task that runs on each raf frame
     * until it returns a falsy value or is aborted
     */
    function loop(callback) {
        let task;
        if (tasks.size === 0)
            raf(run_tasks);
        return {
            promise: new Promise(fulfill => {
                tasks.add(task = { c: callback, f: fulfill });
            }),
            abort() {
                tasks.delete(task);
            }
        };
    }

    function append(target, node) {
        target.appendChild(node);
    }
    function insert(target, node, anchor) {
        target.insertBefore(node, anchor || null);
    }
    function detach(node) {
        node.parentNode.removeChild(node);
    }
    function destroy_each(iterations, detaching) {
        for (let i = 0; i < iterations.length; i += 1) {
            if (iterations[i])
                iterations[i].d(detaching);
        }
    }
    function element(name) {
        return document.createElement(name);
    }
    function svg_element(name) {
        return document.createElementNS('http://www.w3.org/2000/svg', name);
    }
    function text(data) {
        return document.createTextNode(data);
    }
    function space() {
        return text(' ');
    }
    function empty() {
        return text('');
    }
    function listen(node, event, handler, options) {
        node.addEventListener(event, handler, options);
        return () => node.removeEventListener(event, handler, options);
    }
    function attr(node, attribute, value) {
        if (value == null)
            node.removeAttribute(attribute);
        else if (node.getAttribute(attribute) !== value)
            node.setAttribute(attribute, value);
    }
    function set_attributes(node, attributes) {
        // @ts-ignore
        const descriptors = Object.getOwnPropertyDescriptors(node.__proto__);
        for (const key in attributes) {
            if (attributes[key] == null) {
                node.removeAttribute(key);
            }
            else if (key === 'style') {
                node.style.cssText = attributes[key];
            }
            else if (key === '__value') {
                node.value = node[key] = attributes[key];
            }
            else if (descriptors[key] && descriptors[key].set) {
                node[key] = attributes[key];
            }
            else {
                attr(node, key, attributes[key]);
            }
        }
    }
    function set_custom_element_data(node, prop, value) {
        if (prop in node) {
            node[prop] = value;
        }
        else {
            attr(node, prop, value);
        }
    }
    function to_number(value) {
        return value === '' ? undefined : +value;
    }
    function children(element) {
        return Array.from(element.childNodes);
    }
    function claim_element(nodes, name, attributes, svg) {
        for (let i = 0; i < nodes.length; i += 1) {
            const node = nodes[i];
            if (node.nodeName === name) {
                let j = 0;
                while (j < node.attributes.length) {
                    const attribute = node.attributes[j];
                    if (attributes[attribute.name]) {
                        j++;
                    }
                    else {
                        node.removeAttribute(attribute.name);
                    }
                }
                return nodes.splice(i, 1)[0];
            }
        }
        return svg ? svg_element(name) : element(name);
    }
    function claim_text(nodes, data) {
        for (let i = 0; i < nodes.length; i += 1) {
            const node = nodes[i];
            if (node.nodeType === 3) {
                node.data = '' + data;
                return nodes.splice(i, 1)[0];
            }
        }
        return text(data);
    }
    function claim_space(nodes) {
        return claim_text(nodes, ' ');
    }
    function set_input_value(input, value) {
        input.value = value == null ? '' : value;
    }
    function set_style(node, key, value, important) {
        node.style.setProperty(key, value, important ? 'important' : '');
    }
    function select_option(select, value) {
        for (let i = 0; i < select.options.length; i += 1) {
            const option = select.options[i];
            if (option.__value === value) {
                option.selected = true;
                return;
            }
        }
    }
    function select_value(select) {
        const selected_option = select.querySelector(':checked') || select.options[0];
        return selected_option && selected_option.__value;
    }
    // unfortunately this can't be a constant as that wouldn't be tree-shakeable
    // so we cache the result instead
    let crossorigin;
    function is_crossorigin() {
        if (crossorigin === undefined) {
            crossorigin = false;
            try {
                if (typeof window !== 'undefined' && window.parent) {
                    void window.parent.document;
                }
            }
            catch (error) {
                crossorigin = true;
            }
        }
        return crossorigin;
    }
    function add_resize_listener(node, fn) {
        const computed_style = getComputedStyle(node);
        const z_index = (parseInt(computed_style.zIndex) || 0) - 1;
        if (computed_style.position === 'static') {
            node.style.position = 'relative';
        }
        const iframe = element('iframe');
        iframe.setAttribute('style', `display: block; position: absolute; top: 0; left: 0; width: 100%; height: 100%; ` +
            `overflow: hidden; border: 0; opacity: 0; pointer-events: none; z-index: ${z_index};`);
        iframe.setAttribute('aria-hidden', 'true');
        iframe.tabIndex = -1;
        const crossorigin = is_crossorigin();
        let unsubscribe;
        if (crossorigin) {
            iframe.src = `data:text/html,<script>onresize=function(){parent.postMessage(0,'*')}</script>`;
            unsubscribe = listen(window, 'message', (event) => {
                if (event.source === iframe.contentWindow)
                    fn();
            });
        }
        else {
            iframe.src = 'about:blank';
            iframe.onload = () => {
                unsubscribe = listen(iframe.contentWindow, 'resize', fn);
            };
        }
        append(node, iframe);
        return () => {
            if (crossorigin) {
                unsubscribe();
            }
            else if (unsubscribe && iframe.contentWindow) {
                unsubscribe();
            }
            detach(iframe);
        };
    }
    function toggle_class(element, name, toggle) {
        element.classList[toggle ? 'add' : 'remove'](name);
    }
    function custom_event(type, detail) {
        const e = document.createEvent('CustomEvent');
        e.initCustomEvent(type, false, false, detail);
        return e;
    }
    function query_selector_all(selector, parent = document.body) {
        return Array.from(parent.querySelectorAll(selector));
    }
    class HtmlTag {
        constructor(anchor = null) {
            this.a = anchor;
            this.e = this.n = null;
        }
        m(html, target, anchor = null) {
            if (!this.e) {
                this.e = element(target.nodeName);
                this.t = target;
                this.h(html);
            }
            this.i(anchor);
        }
        h(html) {
            this.e.innerHTML = html;
            this.n = Array.from(this.e.childNodes);
        }
        i(anchor) {
            for (let i = 0; i < this.n.length; i += 1) {
                insert(this.t, this.n[i], anchor);
            }
        }
        p(html) {
            this.d();
            this.h(html);
            this.i(this.a);
        }
        d() {
            this.n.forEach(detach);
        }
    }

    const active_docs = new Set();
    let active = 0;
    // https://github.com/darkskyapp/string-hash/blob/master/index.js
    function hash(str) {
        let hash = 5381;
        let i = str.length;
        while (i--)
            hash = ((hash << 5) - hash) ^ str.charCodeAt(i);
        return hash >>> 0;
    }
    function create_rule(node, a, b, duration, delay, ease, fn, uid = 0) {
        const step = 16.666 / duration;
        let keyframes = '{\n';
        for (let p = 0; p <= 1; p += step) {
            const t = a + (b - a) * ease(p);
            keyframes += p * 100 + `%{${fn(t, 1 - t)}}\n`;
        }
        const rule = keyframes + `100% {${fn(b, 1 - b)}}\n}`;
        const name = `__svelte_${hash(rule)}_${uid}`;
        const doc = node.ownerDocument;
        active_docs.add(doc);
        const stylesheet = doc.__svelte_stylesheet || (doc.__svelte_stylesheet = doc.head.appendChild(element('style')).sheet);
        const current_rules = doc.__svelte_rules || (doc.__svelte_rules = {});
        if (!current_rules[name]) {
            current_rules[name] = true;
            stylesheet.insertRule(`@keyframes ${name} ${rule}`, stylesheet.cssRules.length);
        }
        const animation = node.style.animation || '';
        node.style.animation = `${animation ? `${animation}, ` : ``}${name} ${duration}ms linear ${delay}ms 1 both`;
        active += 1;
        return name;
    }
    function delete_rule(node, name) {
        const previous = (node.style.animation || '').split(', ');
        const next = previous.filter(name
            ? anim => anim.indexOf(name) < 0 // remove specific animation
            : anim => anim.indexOf('__svelte') === -1 // remove all Svelte animations
        );
        const deleted = previous.length - next.length;
        if (deleted) {
            node.style.animation = next.join(', ');
            active -= deleted;
            if (!active)
                clear_rules();
        }
    }
    function clear_rules() {
        raf(() => {
            if (active)
                return;
            active_docs.forEach(doc => {
                const stylesheet = doc.__svelte_stylesheet;
                let i = stylesheet.cssRules.length;
                while (i--)
                    stylesheet.deleteRule(i);
                doc.__svelte_rules = {};
            });
            active_docs.clear();
        });
    }

    let current_component;
    function set_current_component(component) {
        current_component = component;
    }
    function get_current_component() {
        if (!current_component)
            throw new Error(`Function called outside component initialization`);
        return current_component;
    }
    function beforeUpdate(fn) {
        get_current_component().$$.before_update.push(fn);
    }
    function onMount(fn) {
        get_current_component().$$.on_mount.push(fn);
    }
    function onDestroy(fn) {
        get_current_component().$$.on_destroy.push(fn);
    }
    function createEventDispatcher() {
        const component = get_current_component();
        return (type, detail) => {
            const callbacks = component.$$.callbacks[type];
            if (callbacks) {
                // TODO are there situations where events could be dispatched
                // in a server (non-DOM) environment?
                const event = custom_event(type, detail);
                callbacks.slice().forEach(fn => {
                    fn.call(component, event);
                });
            }
        };
    }
    function setContext(key, context) {
        get_current_component().$$.context.set(key, context);
    }
    function getContext(key) {
        return get_current_component().$$.context.get(key);
    }

    const dirty_components = [];
    const binding_callbacks = [];
    const render_callbacks = [];
    const flush_callbacks = [];
    const resolved_promise = Promise.resolve();
    let update_scheduled = false;
    function schedule_update() {
        if (!update_scheduled) {
            update_scheduled = true;
            resolved_promise.then(flush);
        }
    }
    function tick() {
        schedule_update();
        return resolved_promise;
    }
    function add_render_callback(fn) {
        render_callbacks.push(fn);
    }
    function add_flush_callback(fn) {
        flush_callbacks.push(fn);
    }
    let flushing = false;
    const seen_callbacks = new Set();
    function flush() {
        if (flushing)
            return;
        flushing = true;
        do {
            // first, call beforeUpdate functions
            // and update components
            for (let i = 0; i < dirty_components.length; i += 1) {
                const component = dirty_components[i];
                set_current_component(component);
                update(component.$$);
            }
            dirty_components.length = 0;
            while (binding_callbacks.length)
                binding_callbacks.pop()();
            // then, once components are updated, call
            // afterUpdate functions. This may cause
            // subsequent updates...
            for (let i = 0; i < render_callbacks.length; i += 1) {
                const callback = render_callbacks[i];
                if (!seen_callbacks.has(callback)) {
                    // ...so guard against infinite loops
                    seen_callbacks.add(callback);
                    callback();
                }
            }
            render_callbacks.length = 0;
        } while (dirty_components.length);
        while (flush_callbacks.length) {
            flush_callbacks.pop()();
        }
        update_scheduled = false;
        flushing = false;
        seen_callbacks.clear();
    }
    function update($$) {
        if ($$.fragment !== null) {
            $$.update();
            run_all($$.before_update);
            const dirty = $$.dirty;
            $$.dirty = [-1];
            $$.fragment && $$.fragment.p($$.ctx, dirty);
            $$.after_update.forEach(add_render_callback);
        }
    }

    let promise;
    function wait() {
        if (!promise) {
            promise = Promise.resolve();
            promise.then(() => {
                promise = null;
            });
        }
        return promise;
    }
    function dispatch(node, direction, kind) {
        node.dispatchEvent(custom_event(`${direction ? 'intro' : 'outro'}${kind}`));
    }
    const outroing = new Set();
    let outros;
    function group_outros() {
        outros = {
            r: 0,
            c: [],
            p: outros // parent group
        };
    }
    function check_outros() {
        if (!outros.r) {
            run_all(outros.c);
        }
        outros = outros.p;
    }
    function transition_in(block, local) {
        if (block && block.i) {
            outroing.delete(block);
            block.i(local);
        }
    }
    function transition_out(block, local, detach, callback) {
        if (block && block.o) {
            if (outroing.has(block))
                return;
            outroing.add(block);
            outros.c.push(() => {
                outroing.delete(block);
                if (callback) {
                    if (detach)
                        block.d(1);
                    callback();
                }
            });
            block.o(local);
        }
    }
    const null_transition = { duration: 0 };
    function create_bidirectional_transition(node, fn, params, intro) {
        let config = fn(node, params);
        let t = intro ? 0 : 1;
        let running_program = null;
        let pending_program = null;
        let animation_name = null;
        function clear_animation() {
            if (animation_name)
                delete_rule(node, animation_name);
        }
        function init(program, duration) {
            const d = program.b - t;
            duration *= Math.abs(d);
            return {
                a: t,
                b: program.b,
                d,
                duration,
                start: program.start,
                end: program.start + duration,
                group: program.group
            };
        }
        function go(b) {
            const { delay = 0, duration = 300, easing = identity, tick = noop, css } = config || null_transition;
            const program = {
                start: now() + delay,
                b
            };
            if (!b) {
                // @ts-ignore todo: improve typings
                program.group = outros;
                outros.r += 1;
            }
            if (running_program) {
                pending_program = program;
            }
            else {
                // if this is an intro, and there's a delay, we need to do
                // an initial tick and/or apply CSS animation immediately
                if (css) {
                    clear_animation();
                    animation_name = create_rule(node, t, b, duration, delay, easing, css);
                }
                if (b)
                    tick(0, 1);
                running_program = init(program, duration);
                add_render_callback(() => dispatch(node, b, 'start'));
                loop(now => {
                    if (pending_program && now > pending_program.start) {
                        running_program = init(pending_program, duration);
                        pending_program = null;
                        dispatch(node, running_program.b, 'start');
                        if (css) {
                            clear_animation();
                            animation_name = create_rule(node, t, running_program.b, running_program.duration, 0, easing, config.css);
                        }
                    }
                    if (running_program) {
                        if (now >= running_program.end) {
                            tick(t = running_program.b, 1 - t);
                            dispatch(node, running_program.b, 'end');
                            if (!pending_program) {
                                // we're done
                                if (running_program.b) {
                                    // intro — we can tidy up immediately
                                    clear_animation();
                                }
                                else {
                                    // outro — needs to be coordinated
                                    if (!--running_program.group.r)
                                        run_all(running_program.group.c);
                                }
                            }
                            running_program = null;
                        }
                        else if (now >= running_program.start) {
                            const p = now - running_program.start;
                            t = running_program.a + running_program.d * easing(p / running_program.duration);
                            tick(t, 1 - t);
                        }
                    }
                    return !!(running_program || pending_program);
                });
            }
        }
        return {
            run(b) {
                if (is_function(config)) {
                    wait().then(() => {
                        // @ts-ignore
                        config = config();
                        go(b);
                    });
                }
                else {
                    go(b);
                }
            },
            end() {
                clear_animation();
                running_program = pending_program = null;
            }
        };
    }

    function handle_promise(promise, info) {
        const token = info.token = {};
        function update(type, index, key, value) {
            if (info.token !== token)
                return;
            info.resolved = value;
            let child_ctx = info.ctx;
            if (key !== undefined) {
                child_ctx = child_ctx.slice();
                child_ctx[key] = value;
            }
            const block = type && (info.current = type)(child_ctx);
            let needs_flush = false;
            if (info.block) {
                if (info.blocks) {
                    info.blocks.forEach((block, i) => {
                        if (i !== index && block) {
                            group_outros();
                            transition_out(block, 1, 1, () => {
                                info.blocks[i] = null;
                            });
                            check_outros();
                        }
                    });
                }
                else {
                    info.block.d(1);
                }
                block.c();
                transition_in(block, 1);
                block.m(info.mount(), info.anchor);
                needs_flush = true;
            }
            info.block = block;
            if (info.blocks)
                info.blocks[index] = block;
            if (needs_flush) {
                flush();
            }
        }
        if (is_promise(promise)) {
            const current_component = get_current_component();
            promise.then(value => {
                set_current_component(current_component);
                update(info.then, 1, info.value, value);
                set_current_component(null);
            }, error => {
                set_current_component(current_component);
                update(info.catch, 2, info.error, error);
                set_current_component(null);
            });
            // if we previously had a then/catch block, destroy it
            if (info.current !== info.pending) {
                update(info.pending, 0);
                return true;
            }
        }
        else {
            if (info.current !== info.then) {
                update(info.then, 1, info.value, promise);
                return true;
            }
            info.resolved = promise;
        }
    }

    const globals = (typeof window !== 'undefined'
        ? window
        : typeof globalThis !== 'undefined'
            ? globalThis
            : global);
    function outro_and_destroy_block(block, lookup) {
        transition_out(block, 1, 1, () => {
            lookup.delete(block.key);
        });
    }
    function update_keyed_each(old_blocks, dirty, get_key, dynamic, ctx, list, lookup, node, destroy, create_each_block, next, get_context) {
        let o = old_blocks.length;
        let n = list.length;
        let i = o;
        const old_indexes = {};
        while (i--)
            old_indexes[old_blocks[i].key] = i;
        const new_blocks = [];
        const new_lookup = new Map();
        const deltas = new Map();
        i = n;
        while (i--) {
            const child_ctx = get_context(ctx, list, i);
            const key = get_key(child_ctx);
            let block = lookup.get(key);
            if (!block) {
                block = create_each_block(key, child_ctx);
                block.c();
            }
            else if (dynamic) {
                block.p(child_ctx, dirty);
            }
            new_lookup.set(key, new_blocks[i] = block);
            if (key in old_indexes)
                deltas.set(key, Math.abs(i - old_indexes[key]));
        }
        const will_move = new Set();
        const did_move = new Set();
        function insert(block) {
            transition_in(block, 1);
            block.m(node, next);
            lookup.set(block.key, block);
            next = block.first;
            n--;
        }
        while (o && n) {
            const new_block = new_blocks[n - 1];
            const old_block = old_blocks[o - 1];
            const new_key = new_block.key;
            const old_key = old_block.key;
            if (new_block === old_block) {
                // do nothing
                next = new_block.first;
                o--;
                n--;
            }
            else if (!new_lookup.has(old_key)) {
                // remove old block
                destroy(old_block, lookup);
                o--;
            }
            else if (!lookup.has(new_key) || will_move.has(new_key)) {
                insert(new_block);
            }
            else if (did_move.has(old_key)) {
                o--;
            }
            else if (deltas.get(new_key) > deltas.get(old_key)) {
                did_move.add(new_key);
                insert(new_block);
            }
            else {
                will_move.add(old_key);
                o--;
            }
        }
        while (o--) {
            const old_block = old_blocks[o];
            if (!new_lookup.has(old_block.key))
                destroy(old_block, lookup);
        }
        while (n)
            insert(new_blocks[n - 1]);
        return new_blocks;
    }
    function validate_each_keys(ctx, list, get_context, get_key) {
        const keys = new Set();
        for (let i = 0; i < list.length; i++) {
            const key = get_key(get_context(ctx, list, i));
            if (keys.has(key)) {
                throw new Error(`Cannot have duplicate keys in a keyed each`);
            }
            keys.add(key);
        }
    }

    function get_spread_update(levels, updates) {
        const update = {};
        const to_null_out = {};
        const accounted_for = { $$scope: 1 };
        let i = levels.length;
        while (i--) {
            const o = levels[i];
            const n = updates[i];
            if (n) {
                for (const key in o) {
                    if (!(key in n))
                        to_null_out[key] = 1;
                }
                for (const key in n) {
                    if (!accounted_for[key]) {
                        update[key] = n[key];
                        accounted_for[key] = 1;
                    }
                }
                levels[i] = n;
            }
            else {
                for (const key in o) {
                    accounted_for[key] = 1;
                }
            }
        }
        for (const key in to_null_out) {
            if (!(key in update))
                update[key] = undefined;
        }
        return update;
    }
    function get_spread_object(spread_props) {
        return typeof spread_props === 'object' && spread_props !== null ? spread_props : {};
    }

    function bind(component, name, callback) {
        const index = component.$$.props[name];
        if (index !== undefined) {
            component.$$.bound[index] = callback;
            callback(component.$$.ctx[index]);
        }
    }
    function create_component(block) {
        block && block.c();
    }
    function claim_component(block, parent_nodes) {
        block && block.l(parent_nodes);
    }
    function mount_component(component, target, anchor) {
        const { fragment, on_mount, on_destroy, after_update } = component.$$;
        fragment && fragment.m(target, anchor);
        // onMount happens before the initial afterUpdate
        add_render_callback(() => {
            const new_on_destroy = on_mount.map(run).filter(is_function);
            if (on_destroy) {
                on_destroy.push(...new_on_destroy);
            }
            else {
                // Edge case - component was destroyed immediately,
                // most likely as a result of a binding initialising
                run_all(new_on_destroy);
            }
            component.$$.on_mount = [];
        });
        after_update.forEach(add_render_callback);
    }
    function destroy_component(component, detaching) {
        const $$ = component.$$;
        if ($$.fragment !== null) {
            run_all($$.on_destroy);
            $$.fragment && $$.fragment.d(detaching);
            // TODO null out other refs, including component.$$ (but need to
            // preserve final state?)
            $$.on_destroy = $$.fragment = null;
            $$.ctx = [];
        }
    }
    function make_dirty(component, i) {
        if (component.$$.dirty[0] === -1) {
            dirty_components.push(component);
            schedule_update();
            component.$$.dirty.fill(0);
        }
        component.$$.dirty[(i / 31) | 0] |= (1 << (i % 31));
    }
    function init(component, options, instance, create_fragment, not_equal, props, dirty = [-1]) {
        const parent_component = current_component;
        set_current_component(component);
        const prop_values = options.props || {};
        const $$ = component.$$ = {
            fragment: null,
            ctx: null,
            // state
            props,
            update: noop,
            not_equal,
            bound: blank_object(),
            // lifecycle
            on_mount: [],
            on_destroy: [],
            before_update: [],
            after_update: [],
            context: new Map(parent_component ? parent_component.$$.context : []),
            // everything else
            callbacks: blank_object(),
            dirty
        };
        let ready = false;
        $$.ctx = instance
            ? instance(component, prop_values, (i, ret, ...rest) => {
                const value = rest.length ? rest[0] : ret;
                if ($$.ctx && not_equal($$.ctx[i], $$.ctx[i] = value)) {
                    if ($$.bound[i])
                        $$.bound[i](value);
                    if (ready)
                        make_dirty(component, i);
                }
                return ret;
            })
            : [];
        $$.update();
        ready = true;
        run_all($$.before_update);
        // `false` as a special case of no DOM component
        $$.fragment = create_fragment ? create_fragment($$.ctx) : false;
        if (options.target) {
            if (options.hydrate) {
                const nodes = children(options.target);
                // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
                $$.fragment && $$.fragment.l(nodes);
                nodes.forEach(detach);
            }
            else {
                // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
                $$.fragment && $$.fragment.c();
            }
            if (options.intro)
                transition_in(component.$$.fragment);
            mount_component(component, options.target, options.anchor);
            flush();
        }
        set_current_component(parent_component);
    }
    class SvelteComponent {
        $destroy() {
            destroy_component(this, 1);
            this.$destroy = noop;
        }
        $on(type, callback) {
            const callbacks = (this.$$.callbacks[type] || (this.$$.callbacks[type] = []));
            callbacks.push(callback);
            return () => {
                const index = callbacks.indexOf(callback);
                if (index !== -1)
                    callbacks.splice(index, 1);
            };
        }
        $set() {
            // overridden by instance, if it has props
        }
    }

    function dispatch_dev(type, detail) {
        document.dispatchEvent(custom_event(type, Object.assign({ version: '3.23.0' }, detail)));
    }
    function append_dev(target, node) {
        dispatch_dev("SvelteDOMInsert", { target, node });
        append(target, node);
    }
    function insert_dev(target, node, anchor) {
        dispatch_dev("SvelteDOMInsert", { target, node, anchor });
        insert(target, node, anchor);
    }
    function detach_dev(node) {
        dispatch_dev("SvelteDOMRemove", { node });
        detach(node);
    }
    function listen_dev(node, event, handler, options, has_prevent_default, has_stop_propagation) {
        const modifiers = options === true ? ["capture"] : options ? Array.from(Object.keys(options)) : [];
        if (has_prevent_default)
            modifiers.push('preventDefault');
        if (has_stop_propagation)
            modifiers.push('stopPropagation');
        dispatch_dev("SvelteDOMAddEventListener", { node, event, handler, modifiers });
        const dispose = listen(node, event, handler, options);
        return () => {
            dispatch_dev("SvelteDOMRemoveEventListener", { node, event, handler, modifiers });
            dispose();
        };
    }
    function attr_dev(node, attribute, value) {
        attr(node, attribute, value);
        if (value == null)
            dispatch_dev("SvelteDOMRemoveAttribute", { node, attribute });
        else
            dispatch_dev("SvelteDOMSetAttribute", { node, attribute, value });
    }
    function prop_dev(node, property, value) {
        node[property] = value;
        dispatch_dev("SvelteDOMSetProperty", { node, property, value });
    }
    function set_data_dev(text, data) {
        data = '' + data;
        if (text.data === data)
            return;
        dispatch_dev("SvelteDOMSetData", { node: text, data });
        text.data = data;
    }
    function validate_each_argument(arg) {
        if (typeof arg !== 'string' && !(arg && typeof arg === 'object' && 'length' in arg)) {
            let msg = '{#each} only iterates over array-like objects.';
            if (typeof Symbol === 'function' && arg && Symbol.iterator in arg) {
                msg += ' You can use a spread to convert this iterable into an array.';
            }
            throw new Error(msg);
        }
    }
    function validate_slots(name, slot, keys) {
        for (const slot_key of Object.keys(slot)) {
            if (!~keys.indexOf(slot_key)) {
                console.warn(`<${name}> received an unexpected slot "${slot_key}".`);
            }
        }
    }
    class SvelteComponentDev extends SvelteComponent {
        constructor(options) {
            if (!options || (!options.target && !options.$$inline)) {
                throw new Error(`'target' is a required option`);
            }
            super();
        }
        $destroy() {
            super.$destroy();
            this.$destroy = () => {
                console.warn(`Component was already destroyed`); // eslint-disable-line no-console
            };
        }
        $capture_state() { }
        $inject_state() { }
    }

    const subscriber_queue = [];
    /**
     * Creates a `Readable` store that allows reading by subscription.
     * @param value initial value
     * @param {StartStopNotifier}start start and stop notifications for subscriptions
     */
    function readable(value, start) {
        return {
            subscribe: writable(value, start).subscribe,
        };
    }
    /**
     * Create a `Writable` store that allows both updating and reading by subscription.
     * @param {*=}value initial value
     * @param {StartStopNotifier=}start start and stop notifications for subscriptions
     */
    function writable(value, start = noop) {
        let stop;
        const subscribers = [];
        function set(new_value) {
            if (safe_not_equal(value, new_value)) {
                value = new_value;
                if (stop) { // store is ready
                    const run_queue = !subscriber_queue.length;
                    for (let i = 0; i < subscribers.length; i += 1) {
                        const s = subscribers[i];
                        s[1]();
                        subscriber_queue.push(s, value);
                    }
                    if (run_queue) {
                        for (let i = 0; i < subscriber_queue.length; i += 2) {
                            subscriber_queue[i][0](subscriber_queue[i + 1]);
                        }
                        subscriber_queue.length = 0;
                    }
                }
            }
        }
        function update(fn) {
            set(fn(value));
        }
        function subscribe(run, invalidate = noop) {
            const subscriber = [run, invalidate];
            subscribers.push(subscriber);
            if (subscribers.length === 1) {
                stop = start(set) || noop;
            }
            run(value);
            return () => {
                const index = subscribers.indexOf(subscriber);
                if (index !== -1) {
                    subscribers.splice(index, 1);
                }
                if (subscribers.length === 0) {
                    stop();
                    stop = null;
                }
            };
        }
        return { set, update, subscribe };
    }
    function derived(stores, fn, initial_value) {
        const single = !Array.isArray(stores);
        const stores_array = single
            ? [stores]
            : stores;
        const auto = fn.length < 2;
        return readable(initial_value, (set) => {
            let inited = false;
            const values = [];
            let pending = 0;
            let cleanup = noop;
            const sync = () => {
                if (pending) {
                    return;
                }
                cleanup();
                const result = fn(single ? values[0] : values, set);
                if (auto) {
                    set(result);
                }
                else {
                    cleanup = is_function(result) ? result : noop;
                }
            };
            const unsubscribers = stores_array.map((store, i) => subscribe(store, (value) => {
                values[i] = value;
                pending &= ~(1 << i);
                if (inited) {
                    sync();
                }
            }, () => {
                pending |= (1 << i);
            }));
            inited = true;
            sync();
            return function stop() {
                run_all(unsubscribers);
                cleanup();
            };
        });
    }

    const LOCATION = {};
    const ROUTER = {};

    /**
     * Adapted from https://github.com/reach/router/blob/b60e6dd781d5d3a4bdaaf4de665649c0f6a7e78d/src/lib/history.js
     *
     * https://github.com/reach/router/blob/master/LICENSE
     * */

    function getLocation(source) {
      return {
        ...source.location,
        state: source.history.state,
        key: (source.history.state && source.history.state.key) || "initial"
      };
    }

    function createHistory(source, options) {
      const listeners = [];
      let location = getLocation(source);

      return {
        get location() {
          return location;
        },

        listen(listener) {
          listeners.push(listener);

          const popstateListener = () => {
            location = getLocation(source);
            listener({ location, action: "POP" });
          };

          source.addEventListener("popstate", popstateListener);

          return () => {
            source.removeEventListener("popstate", popstateListener);

            const index = listeners.indexOf(listener);
            listeners.splice(index, 1);
          };
        },

        navigate(to, { state, replace = false } = {}) {
          state = { ...state, key: Date.now() + "" };
          // try...catch iOS Safari limits to 100 pushState calls
          try {
            if (replace) {
              source.history.replaceState(state, null, to);
            } else {
              source.history.pushState(state, null, to);
            }
          } catch (e) {
            source.location[replace ? "replace" : "assign"](to);
          }

          location = getLocation(source);
          listeners.forEach(listener => listener({ location, action: "PUSH" }));
        }
      };
    }

    // Stores history entries in memory for testing or other platforms like Native
    function createMemorySource(initialPathname = "/") {
      let index = 0;
      const stack = [{ pathname: initialPathname, search: "" }];
      const states = [];

      return {
        get location() {
          return stack[index];
        },
        addEventListener(name, fn) {},
        removeEventListener(name, fn) {},
        history: {
          get entries() {
            return stack;
          },
          get index() {
            return index;
          },
          get state() {
            return states[index];
          },
          pushState(state, _, uri) {
            const [pathname, search = ""] = uri.split("?");
            index++;
            stack.push({ pathname, search });
            states.push(state);
          },
          replaceState(state, _, uri) {
            const [pathname, search = ""] = uri.split("?");
            stack[index] = { pathname, search };
            states[index] = state;
          }
        }
      };
    }

    // Global history uses window.history as the source if available,
    // otherwise a memory history
    const canUseDOM = Boolean(
      typeof window !== "undefined" &&
        window.document &&
        window.document.createElement
    );
    const globalHistory = createHistory(canUseDOM ? window : createMemorySource());
    const { navigate } = globalHistory;

    /**
     * Adapted from https://github.com/reach/router/blob/b60e6dd781d5d3a4bdaaf4de665649c0f6a7e78d/src/lib/utils.js
     *
     * https://github.com/reach/router/blob/master/LICENSE
     * */

    const paramRe = /^:(.+)/;

    const SEGMENT_POINTS = 4;
    const STATIC_POINTS = 3;
    const DYNAMIC_POINTS = 2;
    const SPLAT_PENALTY = 1;
    const ROOT_POINTS = 1;

    /**
     * Check if `string` starts with `search`
     * @param {string} string
     * @param {string} search
     * @return {boolean}
     */
    function startsWith(string, search) {
      return string.substr(0, search.length) === search;
    }

    /**
     * Check if `segment` is a root segment
     * @param {string} segment
     * @return {boolean}
     */
    function isRootSegment(segment) {
      return segment === "";
    }

    /**
     * Check if `segment` is a dynamic segment
     * @param {string} segment
     * @return {boolean}
     */
    function isDynamic(segment) {
      return paramRe.test(segment);
    }

    /**
     * Check if `segment` is a splat
     * @param {string} segment
     * @return {boolean}
     */
    function isSplat(segment) {
      return segment[0] === "*";
    }

    /**
     * Split up the URI into segments delimited by `/`
     * @param {string} uri
     * @return {string[]}
     */
    function segmentize(uri) {
      return (
        uri
          // Strip starting/ending `/`
          .replace(/(^\/+|\/+$)/g, "")
          .split("/")
      );
    }

    /**
     * Strip `str` of potential start and end `/`
     * @param {string} str
     * @return {string}
     */
    function stripSlashes(str) {
      return str.replace(/(^\/+|\/+$)/g, "");
    }

    /**
     * Score a route depending on how its individual segments look
     * @param {object} route
     * @param {number} index
     * @return {object}
     */
    function rankRoute(route, index) {
      const score = route.default
        ? 0
        : segmentize(route.path).reduce((score, segment) => {
            score += SEGMENT_POINTS;

            if (isRootSegment(segment)) {
              score += ROOT_POINTS;
            } else if (isDynamic(segment)) {
              score += DYNAMIC_POINTS;
            } else if (isSplat(segment)) {
              score -= SEGMENT_POINTS + SPLAT_PENALTY;
            } else {
              score += STATIC_POINTS;
            }

            return score;
          }, 0);

      return { route, score, index };
    }

    /**
     * Give a score to all routes and sort them on that
     * @param {object[]} routes
     * @return {object[]}
     */
    function rankRoutes(routes) {
      return (
        routes
          .map(rankRoute)
          // If two routes have the exact same score, we go by index instead
          .sort((a, b) =>
            a.score < b.score ? 1 : a.score > b.score ? -1 : a.index - b.index
          )
      );
    }

    /**
     * Ranks and picks the best route to match. Each segment gets the highest
     * amount of points, then the type of segment gets an additional amount of
     * points where
     *
     *  static > dynamic > splat > root
     *
     * This way we don't have to worry about the order of our routes, let the
     * computers do it.
     *
     * A route looks like this
     *
     *  { path, default, value }
     *
     * And a returned match looks like:
     *
     *  { route, params, uri }
     *
     * @param {object[]} routes
     * @param {string} uri
     * @return {?object}
     */
    function pick(routes, uri) {
      let match;
      let default_;

      const [uriPathname] = uri.split("?");
      const uriSegments = segmentize(uriPathname);
      const isRootUri = uriSegments[0] === "";
      const ranked = rankRoutes(routes);

      for (let i = 0, l = ranked.length; i < l; i++) {
        const route = ranked[i].route;
        let missed = false;

        if (route.default) {
          default_ = {
            route,
            params: {},
            uri
          };
          continue;
        }

        const routeSegments = segmentize(route.path);
        const params = {};
        const max = Math.max(uriSegments.length, routeSegments.length);
        let index = 0;

        for (; index < max; index++) {
          const routeSegment = routeSegments[index];
          const uriSegment = uriSegments[index];

          if (routeSegment !== undefined && isSplat(routeSegment)) {
            // Hit a splat, just grab the rest, and return a match
            // uri:   /files/documents/work
            // route: /files/* or /files/*splatname
            const splatName = routeSegment === "*" ? "*" : routeSegment.slice(1);

            params[splatName] = uriSegments
              .slice(index)
              .map(decodeURIComponent)
              .join("/");
            break;
          }

          if (uriSegment === undefined) {
            // URI is shorter than the route, no match
            // uri:   /users
            // route: /users/:userId
            missed = true;
            break;
          }

          let dynamicMatch = paramRe.exec(routeSegment);

          if (dynamicMatch && !isRootUri) {
            const value = decodeURIComponent(uriSegment);
            params[dynamicMatch[1]] = value;
          } else if (routeSegment !== uriSegment) {
            // Current segments don't match, not dynamic, not splat, so no match
            // uri:   /users/123/settings
            // route: /users/:id/profile
            missed = true;
            break;
          }
        }

        if (!missed) {
          match = {
            route,
            params,
            uri: "/" + uriSegments.slice(0, index).join("/")
          };
          break;
        }
      }

      return match || default_ || null;
    }

    /**
     * Check if the `path` matches the `uri`.
     * @param {string} path
     * @param {string} uri
     * @return {?object}
     */
    function match(route, uri) {
      return pick([route], uri);
    }

    /**
     * Add the query to the pathname if a query is given
     * @param {string} pathname
     * @param {string} [query]
     * @return {string}
     */
    function addQuery(pathname, query) {
      return pathname + (query ? `?${query}` : "");
    }

    /**
     * Resolve URIs as though every path is a directory, no files. Relative URIs
     * in the browser can feel awkward because not only can you be "in a directory",
     * you can be "at a file", too. For example:
     *
     *  browserSpecResolve('foo', '/bar/') => /bar/foo
     *  browserSpecResolve('foo', '/bar') => /foo
     *
     * But on the command line of a file system, it's not as complicated. You can't
     * `cd` from a file, only directories. This way, links have to know less about
     * their current path. To go deeper you can do this:
     *
     *  <Link to="deeper"/>
     *  // instead of
     *  <Link to=`{${props.uri}/deeper}`/>
     *
     * Just like `cd`, if you want to go deeper from the command line, you do this:
     *
     *  cd deeper
     *  # not
     *  cd $(pwd)/deeper
     *
     * By treating every path as a directory, linking to relative paths should
     * require less contextual information and (fingers crossed) be more intuitive.
     * @param {string} to
     * @param {string} base
     * @return {string}
     */
    function resolve(to, base) {
      // /foo/bar, /baz/qux => /foo/bar
      if (startsWith(to, "/")) {
        return to;
      }

      const [toPathname, toQuery] = to.split("?");
      const [basePathname] = base.split("?");
      const toSegments = segmentize(toPathname);
      const baseSegments = segmentize(basePathname);

      // ?a=b, /users?b=c => /users?a=b
      if (toSegments[0] === "") {
        return addQuery(basePathname, toQuery);
      }

      // profile, /users/789 => /users/789/profile
      if (!startsWith(toSegments[0], ".")) {
        const pathname = baseSegments.concat(toSegments).join("/");

        return addQuery((basePathname === "/" ? "" : "/") + pathname, toQuery);
      }

      // ./       , /users/123 => /users/123
      // ../      , /users/123 => /users
      // ../..    , /users/123 => /
      // ../../one, /a/b/c/d   => /a/b/one
      // .././one , /a/b/c/d   => /a/b/c/one
      const allSegments = baseSegments.concat(toSegments);
      const segments = [];

      allSegments.forEach(segment => {
        if (segment === "..") {
          segments.pop();
        } else if (segment !== ".") {
          segments.push(segment);
        }
      });

      return addQuery("/" + segments.join("/"), toQuery);
    }

    /**
     * Combines the `basepath` and the `path` into one path.
     * @param {string} basepath
     * @param {string} path
     */
    function combinePaths(basepath, path) {
      return `${stripSlashes(
    path === "/" ? basepath : `${stripSlashes(basepath)}/${stripSlashes(path)}`
  )}/`;
    }

    /**
     * Decides whether a given `event` should result in a navigation or not.
     * @param {object} event
     */
    function shouldNavigate(event) {
      return (
        !event.defaultPrevented &&
        event.button === 0 &&
        !(event.metaKey || event.altKey || event.ctrlKey || event.shiftKey)
      );
    }

    /* node_modules\svelte-routing\src\Router.svelte generated by Svelte v3.23.0 */

    function create_fragment(ctx) {
    	let current;
    	const default_slot_template = /*$$slots*/ ctx[16].default;
    	const default_slot = create_slot(default_slot_template, ctx, /*$$scope*/ ctx[15], null);

    	const block = {
    		c: function create() {
    			if (default_slot) default_slot.c();
    		},
    		l: function claim(nodes) {
    			if (default_slot) default_slot.l(nodes);
    		},
    		m: function mount(target, anchor) {
    			if (default_slot) {
    				default_slot.m(target, anchor);
    			}

    			current = true;
    		},
    		p: function update(ctx, [dirty]) {
    			if (default_slot) {
    				if (default_slot.p && dirty & /*$$scope*/ 32768) {
    					update_slot(default_slot, default_slot_template, ctx, /*$$scope*/ ctx[15], dirty, null, null);
    				}
    			}
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(default_slot, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(default_slot, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (default_slot) default_slot.d(detaching);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance($$self, $$props, $$invalidate) {
    	let $base;
    	let $location;
    	let $routes;
    	let { basepath = "/" } = $$props;
    	let { url = null } = $$props;
    	const locationContext = getContext(LOCATION);
    	const routerContext = getContext(ROUTER);
    	const routes = writable([]);
    	validate_store(routes, "routes");
    	component_subscribe($$self, routes, value => $$invalidate(8, $routes = value));
    	const activeRoute = writable(null);
    	let hasActiveRoute = false; // Used in SSR to synchronously set that a Route is active.

    	// If locationContext is not set, this is the topmost Router in the tree.
    	// If the `url` prop is given we force the location to it.
    	const location = locationContext || writable(url ? { pathname: url } : globalHistory.location);

    	validate_store(location, "location");
    	component_subscribe($$self, location, value => $$invalidate(7, $location = value));

    	// If routerContext is set, the routerBase of the parent Router
    	// will be the base for this Router's descendants.
    	// If routerContext is not set, the path and resolved uri will both
    	// have the value of the basepath prop.
    	const base = routerContext
    	? routerContext.routerBase
    	: writable({ path: basepath, uri: basepath });

    	validate_store(base, "base");
    	component_subscribe($$self, base, value => $$invalidate(6, $base = value));

    	const routerBase = derived([base, activeRoute], ([base, activeRoute]) => {
    		// If there is no activeRoute, the routerBase will be identical to the base.
    		if (activeRoute === null) {
    			return base;
    		}

    		const { path: basepath } = base;
    		const { route, uri } = activeRoute;

    		// Remove the potential /* or /*splatname from
    		// the end of the child Routes relative paths.
    		const path = route.default
    		? basepath
    		: route.path.replace(/\*.*$/, "");

    		return { path, uri };
    	});

    	function registerRoute(route) {
    		const { path: basepath } = $base;
    		let { path } = route;

    		// We store the original path in the _path property so we can reuse
    		// it when the basepath changes. The only thing that matters is that
    		// the route reference is intact, so mutation is fine.
    		route._path = path;

    		route.path = combinePaths(basepath, path);

    		if (typeof window === "undefined") {
    			// In SSR we should set the activeRoute immediately if it is a match.
    			// If there are more Routes being registered after a match is found,
    			// we just skip them.
    			if (hasActiveRoute) {
    				return;
    			}

    			const matchingRoute = match(route, $location.pathname);

    			if (matchingRoute) {
    				activeRoute.set(matchingRoute);
    				hasActiveRoute = true;
    			}
    		} else {
    			routes.update(rs => {
    				rs.push(route);
    				return rs;
    			});
    		}
    	}

    	function unregisterRoute(route) {
    		routes.update(rs => {
    			const index = rs.indexOf(route);
    			rs.splice(index, 1);
    			return rs;
    		});
    	}

    	if (!locationContext) {
    		// The topmost Router in the tree is responsible for updating
    		// the location store and supplying it through context.
    		onMount(() => {
    			const unlisten = globalHistory.listen(history => {
    				location.set(history.location);
    			});

    			return unlisten;
    		});

    		setContext(LOCATION, location);
    	}

    	setContext(ROUTER, {
    		activeRoute,
    		base,
    		routerBase,
    		registerRoute,
    		unregisterRoute
    	});

    	const writable_props = ["basepath", "url"];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console.warn(`<Router> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("Router", $$slots, ['default']);

    	$$self.$set = $$props => {
    		if ("basepath" in $$props) $$invalidate(3, basepath = $$props.basepath);
    		if ("url" in $$props) $$invalidate(4, url = $$props.url);
    		if ("$$scope" in $$props) $$invalidate(15, $$scope = $$props.$$scope);
    	};

    	$$self.$capture_state = () => ({
    		getContext,
    		setContext,
    		onMount,
    		writable,
    		derived,
    		LOCATION,
    		ROUTER,
    		globalHistory,
    		pick,
    		match,
    		stripSlashes,
    		combinePaths,
    		basepath,
    		url,
    		locationContext,
    		routerContext,
    		routes,
    		activeRoute,
    		hasActiveRoute,
    		location,
    		base,
    		routerBase,
    		registerRoute,
    		unregisterRoute,
    		$base,
    		$location,
    		$routes
    	});

    	$$self.$inject_state = $$props => {
    		if ("basepath" in $$props) $$invalidate(3, basepath = $$props.basepath);
    		if ("url" in $$props) $$invalidate(4, url = $$props.url);
    		if ("hasActiveRoute" in $$props) hasActiveRoute = $$props.hasActiveRoute;
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	$$self.$$.update = () => {
    		if ($$self.$$.dirty & /*$base*/ 64) {
    			// This reactive statement will update all the Routes' path when
    			// the basepath changes.
    			 {
    				const { path: basepath } = $base;

    				routes.update(rs => {
    					rs.forEach(r => r.path = combinePaths(basepath, r._path));
    					return rs;
    				});
    			}
    		}

    		if ($$self.$$.dirty & /*$routes, $location*/ 384) {
    			// This reactive statement will be run when the Router is created
    			// when there are no Routes and then again the following tick, so it
    			// will not find an active Route in SSR and in the browser it will only
    			// pick an active Route after all Routes have been registered.
    			 {
    				const bestMatch = pick($routes, $location.pathname);
    				activeRoute.set(bestMatch);
    			}
    		}
    	};

    	return [
    		routes,
    		location,
    		base,
    		basepath,
    		url,
    		hasActiveRoute,
    		$base,
    		$location,
    		$routes,
    		locationContext,
    		routerContext,
    		activeRoute,
    		routerBase,
    		registerRoute,
    		unregisterRoute,
    		$$scope,
    		$$slots
    	];
    }

    class Router extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance, create_fragment, safe_not_equal, { basepath: 3, url: 4 });

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "Router",
    			options,
    			id: create_fragment.name
    		});
    	}

    	get basepath() {
    		throw new Error("<Router>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set basepath(value) {
    		throw new Error("<Router>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get url() {
    		throw new Error("<Router>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set url(value) {
    		throw new Error("<Router>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}
    }

    /* node_modules\svelte-routing\src\Route.svelte generated by Svelte v3.23.0 */

    const get_default_slot_changes = dirty => ({
    	params: dirty & /*routeParams*/ 2,
    	location: dirty & /*$location*/ 16
    });

    const get_default_slot_context = ctx => ({
    	params: /*routeParams*/ ctx[1],
    	location: /*$location*/ ctx[4]
    });

    // (40:0) {#if $activeRoute !== null && $activeRoute.route === route}
    function create_if_block(ctx) {
    	let current_block_type_index;
    	let if_block;
    	let if_block_anchor;
    	let current;
    	const if_block_creators = [create_if_block_1, create_else_block];
    	const if_blocks = [];

    	function select_block_type(ctx, dirty) {
    		if (/*component*/ ctx[0] !== null) return 0;
    		return 1;
    	}

    	current_block_type_index = select_block_type(ctx);
    	if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);

    	const block = {
    		c: function create() {
    			if_block.c();
    			if_block_anchor = empty();
    		},
    		l: function claim(nodes) {
    			if_block.l(nodes);
    			if_block_anchor = empty();
    		},
    		m: function mount(target, anchor) {
    			if_blocks[current_block_type_index].m(target, anchor);
    			insert_dev(target, if_block_anchor, anchor);
    			current = true;
    		},
    		p: function update(ctx, dirty) {
    			let previous_block_index = current_block_type_index;
    			current_block_type_index = select_block_type(ctx);

    			if (current_block_type_index === previous_block_index) {
    				if_blocks[current_block_type_index].p(ctx, dirty);
    			} else {
    				group_outros();

    				transition_out(if_blocks[previous_block_index], 1, 1, () => {
    					if_blocks[previous_block_index] = null;
    				});

    				check_outros();
    				if_block = if_blocks[current_block_type_index];

    				if (!if_block) {
    					if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);
    					if_block.c();
    				}

    				transition_in(if_block, 1);
    				if_block.m(if_block_anchor.parentNode, if_block_anchor);
    			}
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(if_block);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(if_block);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if_blocks[current_block_type_index].d(detaching);
    			if (detaching) detach_dev(if_block_anchor);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block.name,
    		type: "if",
    		source: "(40:0) {#if $activeRoute !== null && $activeRoute.route === route}",
    		ctx
    	});

    	return block;
    }

    // (43:2) {:else}
    function create_else_block(ctx) {
    	let current;
    	const default_slot_template = /*$$slots*/ ctx[13].default;
    	const default_slot = create_slot(default_slot_template, ctx, /*$$scope*/ ctx[12], get_default_slot_context);

    	const block = {
    		c: function create() {
    			if (default_slot) default_slot.c();
    		},
    		l: function claim(nodes) {
    			if (default_slot) default_slot.l(nodes);
    		},
    		m: function mount(target, anchor) {
    			if (default_slot) {
    				default_slot.m(target, anchor);
    			}

    			current = true;
    		},
    		p: function update(ctx, dirty) {
    			if (default_slot) {
    				if (default_slot.p && dirty & /*$$scope, routeParams, $location*/ 4114) {
    					update_slot(default_slot, default_slot_template, ctx, /*$$scope*/ ctx[12], dirty, get_default_slot_changes, get_default_slot_context);
    				}
    			}
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(default_slot, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(default_slot, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (default_slot) default_slot.d(detaching);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_else_block.name,
    		type: "else",
    		source: "(43:2) {:else}",
    		ctx
    	});

    	return block;
    }

    // (41:2) {#if component !== null}
    function create_if_block_1(ctx) {
    	let switch_instance_anchor;
    	let current;

    	const switch_instance_spread_levels = [
    		{ location: /*$location*/ ctx[4] },
    		/*routeParams*/ ctx[1],
    		/*routeProps*/ ctx[2]
    	];

    	var switch_value = /*component*/ ctx[0];

    	function switch_props(ctx) {
    		let switch_instance_props = {};

    		for (let i = 0; i < switch_instance_spread_levels.length; i += 1) {
    			switch_instance_props = assign(switch_instance_props, switch_instance_spread_levels[i]);
    		}

    		return {
    			props: switch_instance_props,
    			$$inline: true
    		};
    	}

    	if (switch_value) {
    		var switch_instance = new switch_value(switch_props());
    	}

    	const block = {
    		c: function create() {
    			if (switch_instance) create_component(switch_instance.$$.fragment);
    			switch_instance_anchor = empty();
    		},
    		l: function claim(nodes) {
    			if (switch_instance) claim_component(switch_instance.$$.fragment, nodes);
    			switch_instance_anchor = empty();
    		},
    		m: function mount(target, anchor) {
    			if (switch_instance) {
    				mount_component(switch_instance, target, anchor);
    			}

    			insert_dev(target, switch_instance_anchor, anchor);
    			current = true;
    		},
    		p: function update(ctx, dirty) {
    			const switch_instance_changes = (dirty & /*$location, routeParams, routeProps*/ 22)
    			? get_spread_update(switch_instance_spread_levels, [
    					dirty & /*$location*/ 16 && { location: /*$location*/ ctx[4] },
    					dirty & /*routeParams*/ 2 && get_spread_object(/*routeParams*/ ctx[1]),
    					dirty & /*routeProps*/ 4 && get_spread_object(/*routeProps*/ ctx[2])
    				])
    			: {};

    			if (switch_value !== (switch_value = /*component*/ ctx[0])) {
    				if (switch_instance) {
    					group_outros();
    					const old_component = switch_instance;

    					transition_out(old_component.$$.fragment, 1, 0, () => {
    						destroy_component(old_component, 1);
    					});

    					check_outros();
    				}

    				if (switch_value) {
    					switch_instance = new switch_value(switch_props());
    					create_component(switch_instance.$$.fragment);
    					transition_in(switch_instance.$$.fragment, 1);
    					mount_component(switch_instance, switch_instance_anchor.parentNode, switch_instance_anchor);
    				} else {
    					switch_instance = null;
    				}
    			} else if (switch_value) {
    				switch_instance.$set(switch_instance_changes);
    			}
    		},
    		i: function intro(local) {
    			if (current) return;
    			if (switch_instance) transition_in(switch_instance.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			if (switch_instance) transition_out(switch_instance.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(switch_instance_anchor);
    			if (switch_instance) destroy_component(switch_instance, detaching);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_1.name,
    		type: "if",
    		source: "(41:2) {#if component !== null}",
    		ctx
    	});

    	return block;
    }

    function create_fragment$1(ctx) {
    	let if_block_anchor;
    	let current;
    	let if_block = /*$activeRoute*/ ctx[3] !== null && /*$activeRoute*/ ctx[3].route === /*route*/ ctx[7] && create_if_block(ctx);

    	const block = {
    		c: function create() {
    			if (if_block) if_block.c();
    			if_block_anchor = empty();
    		},
    		l: function claim(nodes) {
    			if (if_block) if_block.l(nodes);
    			if_block_anchor = empty();
    		},
    		m: function mount(target, anchor) {
    			if (if_block) if_block.m(target, anchor);
    			insert_dev(target, if_block_anchor, anchor);
    			current = true;
    		},
    		p: function update(ctx, [dirty]) {
    			if (/*$activeRoute*/ ctx[3] !== null && /*$activeRoute*/ ctx[3].route === /*route*/ ctx[7]) {
    				if (if_block) {
    					if_block.p(ctx, dirty);

    					if (dirty & /*$activeRoute*/ 8) {
    						transition_in(if_block, 1);
    					}
    				} else {
    					if_block = create_if_block(ctx);
    					if_block.c();
    					transition_in(if_block, 1);
    					if_block.m(if_block_anchor.parentNode, if_block_anchor);
    				}
    			} else if (if_block) {
    				group_outros();

    				transition_out(if_block, 1, 1, () => {
    					if_block = null;
    				});

    				check_outros();
    			}
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(if_block);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(if_block);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (if_block) if_block.d(detaching);
    			if (detaching) detach_dev(if_block_anchor);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$1.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$1($$self, $$props, $$invalidate) {
    	let $activeRoute;
    	let $location;
    	let { path = "" } = $$props;
    	let { component = null } = $$props;
    	const { registerRoute, unregisterRoute, activeRoute } = getContext(ROUTER);
    	validate_store(activeRoute, "activeRoute");
    	component_subscribe($$self, activeRoute, value => $$invalidate(3, $activeRoute = value));
    	const location = getContext(LOCATION);
    	validate_store(location, "location");
    	component_subscribe($$self, location, value => $$invalidate(4, $location = value));

    	const route = {
    		path,
    		// If no path prop is given, this Route will act as the default Route
    		// that is rendered if no other Route in the Router is a match.
    		default: path === ""
    	};

    	let routeParams = {};
    	let routeProps = {};
    	registerRoute(route);

    	// There is no need to unregister Routes in SSR since it will all be
    	// thrown away anyway.
    	if (typeof window !== "undefined") {
    		onDestroy(() => {
    			unregisterRoute(route);
    		});
    	}

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("Route", $$slots, ['default']);

    	$$self.$set = $$new_props => {
    		$$invalidate(11, $$props = assign(assign({}, $$props), exclude_internal_props($$new_props)));
    		if ("path" in $$new_props) $$invalidate(8, path = $$new_props.path);
    		if ("component" in $$new_props) $$invalidate(0, component = $$new_props.component);
    		if ("$$scope" in $$new_props) $$invalidate(12, $$scope = $$new_props.$$scope);
    	};

    	$$self.$capture_state = () => ({
    		getContext,
    		onDestroy,
    		ROUTER,
    		LOCATION,
    		path,
    		component,
    		registerRoute,
    		unregisterRoute,
    		activeRoute,
    		location,
    		route,
    		routeParams,
    		routeProps,
    		$activeRoute,
    		$location
    	});

    	$$self.$inject_state = $$new_props => {
    		$$invalidate(11, $$props = assign(assign({}, $$props), $$new_props));
    		if ("path" in $$props) $$invalidate(8, path = $$new_props.path);
    		if ("component" in $$props) $$invalidate(0, component = $$new_props.component);
    		if ("routeParams" in $$props) $$invalidate(1, routeParams = $$new_props.routeParams);
    		if ("routeProps" in $$props) $$invalidate(2, routeProps = $$new_props.routeProps);
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	$$self.$$.update = () => {
    		if ($$self.$$.dirty & /*$activeRoute*/ 8) {
    			 if ($activeRoute && $activeRoute.route === route) {
    				$$invalidate(1, routeParams = $activeRoute.params);
    			}
    		}

    		 {
    			const { path, component, ...rest } = $$props;
    			$$invalidate(2, routeProps = rest);
    		}
    	};

    	$$props = exclude_internal_props($$props);

    	return [
    		component,
    		routeParams,
    		routeProps,
    		$activeRoute,
    		$location,
    		activeRoute,
    		location,
    		route,
    		path,
    		registerRoute,
    		unregisterRoute,
    		$$props,
    		$$scope,
    		$$slots
    	];
    }

    class Route extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance$1, create_fragment$1, safe_not_equal, { path: 8, component: 0 });

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "Route",
    			options,
    			id: create_fragment$1.name
    		});
    	}

    	get path() {
    		throw new Error("<Route>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set path(value) {
    		throw new Error("<Route>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get component() {
    		throw new Error("<Route>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set component(value) {
    		throw new Error("<Route>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}
    }

    /* node_modules\svelte-routing\src\Link.svelte generated by Svelte v3.23.0 */
    const file = "node_modules\\svelte-routing\\src\\Link.svelte";

    function create_fragment$2(ctx) {
    	let a;
    	let current;
    	let mounted;
    	let dispose;
    	const default_slot_template = /*$$slots*/ ctx[16].default;
    	const default_slot = create_slot(default_slot_template, ctx, /*$$scope*/ ctx[15], null);

    	let a_levels = [
    		{ href: /*href*/ ctx[0] },
    		{ "aria-current": /*ariaCurrent*/ ctx[2] },
    		/*props*/ ctx[1]
    	];

    	let a_data = {};

    	for (let i = 0; i < a_levels.length; i += 1) {
    		a_data = assign(a_data, a_levels[i]);
    	}

    	const block = {
    		c: function create() {
    			a = element("a");
    			if (default_slot) default_slot.c();
    			this.h();
    		},
    		l: function claim(nodes) {
    			a = claim_element(nodes, "A", { href: true, "aria-current": true });
    			var a_nodes = children(a);
    			if (default_slot) default_slot.l(a_nodes);
    			a_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			set_attributes(a, a_data);
    			add_location(a, file, 40, 0, 1249);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, a, anchor);

    			if (default_slot) {
    				default_slot.m(a, null);
    			}

    			current = true;

    			if (!mounted) {
    				dispose = listen_dev(a, "click", /*onClick*/ ctx[5], false, false, false);
    				mounted = true;
    			}
    		},
    		p: function update(ctx, [dirty]) {
    			if (default_slot) {
    				if (default_slot.p && dirty & /*$$scope*/ 32768) {
    					update_slot(default_slot, default_slot_template, ctx, /*$$scope*/ ctx[15], dirty, null, null);
    				}
    			}

    			set_attributes(a, a_data = get_spread_update(a_levels, [
    				dirty & /*href*/ 1 && { href: /*href*/ ctx[0] },
    				dirty & /*ariaCurrent*/ 4 && { "aria-current": /*ariaCurrent*/ ctx[2] },
    				dirty & /*props*/ 2 && /*props*/ ctx[1]
    			]));
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(default_slot, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(default_slot, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(a);
    			if (default_slot) default_slot.d(detaching);
    			mounted = false;
    			dispose();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$2.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$2($$self, $$props, $$invalidate) {
    	let $base;
    	let $location;
    	let { to = "#" } = $$props;
    	let { replace = false } = $$props;
    	let { state = {} } = $$props;
    	let { getProps = () => ({}) } = $$props;
    	const { base } = getContext(ROUTER);
    	validate_store(base, "base");
    	component_subscribe($$self, base, value => $$invalidate(12, $base = value));
    	const location = getContext(LOCATION);
    	validate_store(location, "location");
    	component_subscribe($$self, location, value => $$invalidate(13, $location = value));
    	const dispatch = createEventDispatcher();
    	let href, isPartiallyCurrent, isCurrent, props;

    	function onClick(event) {
    		dispatch("click", event);

    		if (shouldNavigate(event)) {
    			event.preventDefault();

    			// Don't push another entry to the history stack when the user
    			// clicks on a Link to the page they are currently on.
    			const shouldReplace = $location.pathname === href || replace;

    			navigate(href, { state, replace: shouldReplace });
    		}
    	}

    	const writable_props = ["to", "replace", "state", "getProps"];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console.warn(`<Link> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("Link", $$slots, ['default']);

    	$$self.$set = $$props => {
    		if ("to" in $$props) $$invalidate(6, to = $$props.to);
    		if ("replace" in $$props) $$invalidate(7, replace = $$props.replace);
    		if ("state" in $$props) $$invalidate(8, state = $$props.state);
    		if ("getProps" in $$props) $$invalidate(9, getProps = $$props.getProps);
    		if ("$$scope" in $$props) $$invalidate(15, $$scope = $$props.$$scope);
    	};

    	$$self.$capture_state = () => ({
    		getContext,
    		createEventDispatcher,
    		ROUTER,
    		LOCATION,
    		navigate,
    		startsWith,
    		resolve,
    		shouldNavigate,
    		to,
    		replace,
    		state,
    		getProps,
    		base,
    		location,
    		dispatch,
    		href,
    		isPartiallyCurrent,
    		isCurrent,
    		props,
    		onClick,
    		$base,
    		$location,
    		ariaCurrent
    	});

    	$$self.$inject_state = $$props => {
    		if ("to" in $$props) $$invalidate(6, to = $$props.to);
    		if ("replace" in $$props) $$invalidate(7, replace = $$props.replace);
    		if ("state" in $$props) $$invalidate(8, state = $$props.state);
    		if ("getProps" in $$props) $$invalidate(9, getProps = $$props.getProps);
    		if ("href" in $$props) $$invalidate(0, href = $$props.href);
    		if ("isPartiallyCurrent" in $$props) $$invalidate(10, isPartiallyCurrent = $$props.isPartiallyCurrent);
    		if ("isCurrent" in $$props) $$invalidate(11, isCurrent = $$props.isCurrent);
    		if ("props" in $$props) $$invalidate(1, props = $$props.props);
    		if ("ariaCurrent" in $$props) $$invalidate(2, ariaCurrent = $$props.ariaCurrent);
    	};

    	let ariaCurrent;

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	$$self.$$.update = () => {
    		if ($$self.$$.dirty & /*to, $base*/ 4160) {
    			 $$invalidate(0, href = to === "/" ? $base.uri : resolve(to, $base.uri));
    		}

    		if ($$self.$$.dirty & /*$location, href*/ 8193) {
    			 $$invalidate(10, isPartiallyCurrent = startsWith($location.pathname, href));
    		}

    		if ($$self.$$.dirty & /*href, $location*/ 8193) {
    			 $$invalidate(11, isCurrent = href === $location.pathname);
    		}

    		if ($$self.$$.dirty & /*isCurrent*/ 2048) {
    			 $$invalidate(2, ariaCurrent = isCurrent ? "page" : undefined);
    		}

    		if ($$self.$$.dirty & /*getProps, $location, href, isPartiallyCurrent, isCurrent*/ 11777) {
    			 $$invalidate(1, props = getProps({
    				location: $location,
    				href,
    				isPartiallyCurrent,
    				isCurrent
    			}));
    		}
    	};

    	return [
    		href,
    		props,
    		ariaCurrent,
    		base,
    		location,
    		onClick,
    		to,
    		replace,
    		state,
    		getProps,
    		isPartiallyCurrent,
    		isCurrent,
    		$base,
    		$location,
    		dispatch,
    		$$scope,
    		$$slots
    	];
    }

    class Link extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance$2, create_fragment$2, safe_not_equal, { to: 6, replace: 7, state: 8, getProps: 9 });

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "Link",
    			options,
    			id: create_fragment$2.name
    		});
    	}

    	get to() {
    		throw new Error("<Link>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set to(value) {
    		throw new Error("<Link>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get replace() {
    		throw new Error("<Link>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set replace(value) {
    		throw new Error("<Link>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get state() {
    		throw new Error("<Link>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set state(value) {
    		throw new Error("<Link>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get getProps() {
    		throw new Error("<Link>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set getProps(value) {
    		throw new Error("<Link>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}
    }

    /* src\components\Tailwindcss.svelte generated by Svelte v3.23.0 */

    function create_fragment$3(ctx) {
    	const block = {
    		c: noop,
    		l: noop,
    		m: noop,
    		p: noop,
    		i: noop,
    		o: noop,
    		d: noop
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$3.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$3($$self, $$props) {
    	const writable_props = [];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console.warn(`<Tailwindcss> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("Tailwindcss", $$slots, []);
    	return [];
    }

    class Tailwindcss extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance$3, create_fragment$3, safe_not_equal, {});

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "Tailwindcss",
    			options,
    			id: create_fragment$3.name
    		});
    	}
    }

    /* src\components\navigation\NavLink.svelte generated by Svelte v3.23.0 */

    // (23:0) <Link {to} {getProps}>
    function create_default_slot(ctx) {
    	let current;
    	const default_slot_template = /*$$slots*/ ctx[1].default;
    	const default_slot = create_slot(default_slot_template, ctx, /*$$scope*/ ctx[2], null);

    	const block = {
    		c: function create() {
    			if (default_slot) default_slot.c();
    		},
    		l: function claim(nodes) {
    			if (default_slot) default_slot.l(nodes);
    		},
    		m: function mount(target, anchor) {
    			if (default_slot) {
    				default_slot.m(target, anchor);
    			}

    			current = true;
    		},
    		p: function update(ctx, dirty) {
    			if (default_slot) {
    				if (default_slot.p && dirty & /*$$scope*/ 4) {
    					update_slot(default_slot, default_slot_template, ctx, /*$$scope*/ ctx[2], dirty, null, null);
    				}
    			}
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(default_slot, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(default_slot, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (default_slot) default_slot.d(detaching);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot.name,
    		type: "slot",
    		source: "(23:0) <Link {to} {getProps}>",
    		ctx
    	});

    	return block;
    }

    function create_fragment$4(ctx) {
    	let current;

    	const link = new Link({
    			props: {
    				to: /*to*/ ctx[0],
    				getProps,
    				$$slots: { default: [create_default_slot] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const block = {
    		c: function create() {
    			create_component(link.$$.fragment);
    		},
    		l: function claim(nodes) {
    			claim_component(link.$$.fragment, nodes);
    		},
    		m: function mount(target, anchor) {
    			mount_component(link, target, anchor);
    			current = true;
    		},
    		p: function update(ctx, [dirty]) {
    			const link_changes = {};
    			if (dirty & /*to*/ 1) link_changes.to = /*to*/ ctx[0];

    			if (dirty & /*$$scope*/ 4) {
    				link_changes.$$scope = { dirty, ctx };
    			}

    			link.$set(link_changes);
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(link.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(link.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			destroy_component(link, detaching);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$4.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function getProps({ location, href, isPartiallyCurrent, isCurrent }) {
    	const isActive = href === "/"
    	? isCurrent
    	: isPartiallyCurrent || isCurrent;

    	// The object returned here is spread on the anchor element's attributes
    	if (isActive) {
    		return {
    			class: "ml-4 px-3 py-3 rounded-md text-base font-medium leading-5 text-gray-900 bg-gray-300 focus:outline-orange focus:bg-gray-400 transition duration-150 ease-in-out"
    		};
    	}

    	return {
    		class: "ml-4 px-3 py-3 rounded-md text-base font-medium leading-5 text-gray-900 hover:bg-gray-200 focus:outline-none focus:bg-gray-400 transition duration-150 ease-in-out"
    	};
    }

    function instance$4($$self, $$props, $$invalidate) {
    	let { to = "" } = $$props;
    	const writable_props = ["to"];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console.warn(`<NavLink> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("NavLink", $$slots, ['default']);

    	$$self.$set = $$props => {
    		if ("to" in $$props) $$invalidate(0, to = $$props.to);
    		if ("$$scope" in $$props) $$invalidate(2, $$scope = $$props.$$scope);
    	};

    	$$self.$capture_state = () => ({ Link, to, getProps });

    	$$self.$inject_state = $$props => {
    		if ("to" in $$props) $$invalidate(0, to = $$props.to);
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	return [to, $$slots, $$scope];
    }

    class NavLink extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance$4, create_fragment$4, safe_not_equal, { to: 0 });

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "NavLink",
    			options,
    			id: create_fragment$4.name
    		});
    	}

    	get to() {
    		throw new Error("<NavLink>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set to(value) {
    		throw new Error("<NavLink>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}
    }

    function cubicOut(t) {
        const f = t - 1.0;
        return f * f * f + 1.0;
    }
    function sineInOut(t) {
        return -0.5 * (Math.cos(Math.PI * t) - 1);
    }

    function slide(node, { delay = 0, duration = 400, easing = cubicOut }) {
        const style = getComputedStyle(node);
        const opacity = +style.opacity;
        const height = parseFloat(style.height);
        const padding_top = parseFloat(style.paddingTop);
        const padding_bottom = parseFloat(style.paddingBottom);
        const margin_top = parseFloat(style.marginTop);
        const margin_bottom = parseFloat(style.marginBottom);
        const border_top_width = parseFloat(style.borderTopWidth);
        const border_bottom_width = parseFloat(style.borderBottomWidth);
        return {
            delay,
            duration,
            easing,
            css: t => `overflow: hidden;` +
                `opacity: ${Math.min(t * 20, 1) * opacity};` +
                `height: ${t * height}px;` +
                `padding-top: ${t * padding_top}px;` +
                `padding-bottom: ${t * padding_bottom}px;` +
                `margin-top: ${t * margin_top}px;` +
                `margin-bottom: ${t * margin_bottom}px;` +
                `border-top-width: ${t * border_top_width}px;` +
                `border-bottom-width: ${t * border_bottom_width}px;`
        };
    }

    /* node_modules\svelte-click-outside\src\index.svelte generated by Svelte v3.23.0 */
    const file$1 = "node_modules\\svelte-click-outside\\src\\index.svelte";

    function create_fragment$5(ctx) {
    	let t;
    	let div;
    	let current;
    	let mounted;
    	let dispose;
    	const default_slot_template = /*$$slots*/ ctx[6].default;
    	const default_slot = create_slot(default_slot_template, ctx, /*$$scope*/ ctx[5], null);

    	const block = {
    		c: function create() {
    			t = space();
    			div = element("div");
    			if (default_slot) default_slot.c();
    			this.h();
    		},
    		l: function claim(nodes) {
    			t = claim_space(nodes);
    			div = claim_element(nodes, "DIV", {});
    			var div_nodes = children(div);
    			if (default_slot) default_slot.l(div_nodes);
    			div_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			add_location(div, file$1, 31, 0, 549);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, t, anchor);
    			insert_dev(target, div, anchor);

    			if (default_slot) {
    				default_slot.m(div, null);
    			}

    			/*div_binding*/ ctx[7](div);
    			current = true;

    			if (!mounted) {
    				dispose = listen_dev(document.body, "click", /*onClickOutside*/ ctx[1], false, false, false);
    				mounted = true;
    			}
    		},
    		p: function update(ctx, [dirty]) {
    			if (default_slot) {
    				if (default_slot.p && dirty & /*$$scope*/ 32) {
    					update_slot(default_slot, default_slot_template, ctx, /*$$scope*/ ctx[5], dirty, null, null);
    				}
    			}
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(default_slot, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(default_slot, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(t);
    			if (detaching) detach_dev(div);
    			if (default_slot) default_slot.d(detaching);
    			/*div_binding*/ ctx[7](null);
    			mounted = false;
    			dispose();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$5.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$5($$self, $$props, $$invalidate) {
    	let { exclude = [] } = $$props;
    	let child;
    	const dispatch = createEventDispatcher();

    	function isExcluded(target) {
    		var parent = target;

    		while (parent) {
    			if (exclude.indexOf(parent) >= 0 || parent === child) {
    				return true;
    			}

    			parent = parent.parentNode;
    		}

    		return false;
    	}

    	function onClickOutside(event) {
    		if (!isExcluded(event.target)) {
    			dispatch("clickoutside");
    		}
    	}

    	const writable_props = ["exclude"];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console.warn(`<Src> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("Src", $$slots, ['default']);

    	function div_binding($$value) {
    		binding_callbacks[$$value ? "unshift" : "push"](() => {
    			$$invalidate(0, child = $$value);
    		});
    	}

    	$$self.$set = $$props => {
    		if ("exclude" in $$props) $$invalidate(2, exclude = $$props.exclude);
    		if ("$$scope" in $$props) $$invalidate(5, $$scope = $$props.$$scope);
    	};

    	$$self.$capture_state = () => ({
    		createEventDispatcher,
    		exclude,
    		child,
    		dispatch,
    		isExcluded,
    		onClickOutside
    	});

    	$$self.$inject_state = $$props => {
    		if ("exclude" in $$props) $$invalidate(2, exclude = $$props.exclude);
    		if ("child" in $$props) $$invalidate(0, child = $$props.child);
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	return [
    		child,
    		onClickOutside,
    		exclude,
    		dispatch,
    		isExcluded,
    		$$scope,
    		$$slots,
    		div_binding
    	];
    }

    class Src extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance$5, create_fragment$5, safe_not_equal, { exclude: 2 });

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "Src",
    			options,
    			id: create_fragment$5.name
    		});
    	}

    	get exclude() {
    		throw new Error("<Src>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set exclude(value) {
    		throw new Error("<Src>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}
    }

    /* src\components\navigation\NavBar.svelte generated by Svelte v3.23.0 */
    const file$2 = "src\\components\\navigation\\NavBar.svelte";

    // (71:12) <NavLink to="orders">
    function create_default_slot_12(ctx) {
    	let t;

    	const block = {
    		c: function create() {
    			t = text("Orders");
    		},
    		l: function claim(nodes) {
    			t = claim_text(nodes, "Orders");
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, t, anchor);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(t);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot_12.name,
    		type: "slot",
    		source: "(71:12) <NavLink to=\\\"orders\\\">",
    		ctx
    	});

    	return block;
    }

    // (73:12) <NavLink to="clients">
    function create_default_slot_11(ctx) {
    	let t;

    	const block = {
    		c: function create() {
    			t = text("Clients");
    		},
    		l: function claim(nodes) {
    			t = claim_text(nodes, "Clients");
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, t, anchor);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(t);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot_11.name,
    		type: "slot",
    		source: "(73:12) <NavLink to=\\\"clients\\\">",
    		ctx
    	});

    	return block;
    }

    // (75:12) <NavLink to="leads">
    function create_default_slot_10(ctx) {
    	let t;

    	const block = {
    		c: function create() {
    			t = text("Leads");
    		},
    		l: function claim(nodes) {
    			t = claim_text(nodes, "Leads");
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, t, anchor);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(t);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot_10.name,
    		type: "slot",
    		source: "(75:12) <NavLink to=\\\"leads\\\">",
    		ctx
    	});

    	return block;
    }

    // (77:12) <NavLink to="clients">
    function create_default_slot_9(ctx) {
    	let t;

    	const block = {
    		c: function create() {
    			t = text("Revenue + Stats");
    		},
    		l: function claim(nodes) {
    			t = claim_text(nodes, "Revenue + Stats");
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, t, anchor);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(t);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot_9.name,
    		type: "slot",
    		source: "(77:12) <NavLink to=\\\"clients\\\">",
    		ctx
    	});

    	return block;
    }

    // (93:18) <NavLink to="collections/bww">
    function create_default_slot_8(ctx) {
    	let t;

    	const block = {
    		c: function create() {
    			t = text("Buffalo");
    		},
    		l: function claim(nodes) {
    			t = claim_text(nodes, "Buffalo");
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, t, anchor);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(t);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot_8.name,
    		type: "slot",
    		source: "(93:18) <NavLink to=\\\"collections/bww\\\">",
    		ctx
    	});

    	return block;
    }

    // (96:18) <NavLink to="collections/itec">
    function create_default_slot_7(ctx) {
    	let t;

    	const block = {
    		c: function create() {
    			t = text("iTec");
    		},
    		l: function claim(nodes) {
    			t = claim_text(nodes, "iTec");
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, t, anchor);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(t);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot_7.name,
    		type: "slot",
    		source: "(96:18) <NavLink to=\\\"collections/itec\\\">",
    		ctx
    	});

    	return block;
    }

    // (99:18) <NavLink to="collections/thread">
    function create_default_slot_6(ctx) {
    	let t;

    	const block = {
    		c: function create() {
    			t = text("Thread");
    		},
    		l: function claim(nodes) {
    			t = claim_text(nodes, "Thread");
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, t, anchor);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(t);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot_6.name,
    		type: "slot",
    		source: "(99:18) <NavLink to=\\\"collections/thread\\\">",
    		ctx
    	});

    	return block;
    }

    // (102:18) <NavLink to="collections/pending">
    function create_default_slot_5(ctx) {
    	let t;

    	const block = {
    		c: function create() {
    			t = text("Pending");
    		},
    		l: function claim(nodes) {
    			t = claim_text(nodes, "Pending");
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, t, anchor);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(t);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot_5.name,
    		type: "slot",
    		source: "(102:18) <NavLink to=\\\"collections/pending\\\">",
    		ctx
    	});

    	return block;
    }

    // (113:8) <ClickOutside on:clickoutside="{() => (isprofileDropdown = 0)}">
    function create_default_slot_4(ctx) {
    	let div3;
    	let div0;
    	let button;
    	let img;
    	let img_src_value;
    	let t0;
    	let div2;
    	let div1;
    	let a0;
    	let t1;
    	let t2;
    	let a1;
    	let t3;
    	let t4;
    	let a2;
    	let t5;
    	let div2_class_value;
    	let mounted;
    	let dispose;

    	const block = {
    		c: function create() {
    			div3 = element("div");
    			div0 = element("div");
    			button = element("button");
    			img = element("img");
    			t0 = space();
    			div2 = element("div");
    			div1 = element("div");
    			a0 = element("a");
    			t1 = text("Your Profile");
    			t2 = space();
    			a1 = element("a");
    			t3 = text("Settings");
    			t4 = space();
    			a2 = element("a");
    			t5 = text("Sign out");
    			this.h();
    		},
    		l: function claim(nodes) {
    			div3 = claim_element(nodes, "DIV", { class: true });
    			var div3_nodes = children(div3);
    			div0 = claim_element(div3_nodes, "DIV", {});
    			var div0_nodes = children(div0);

    			button = claim_element(div0_nodes, "BUTTON", {
    				class: true,
    				id: true,
    				"aria-label": true,
    				"aria-haspopup": true
    			});

    			var button_nodes = children(button);
    			img = claim_element(button_nodes, "IMG", { class: true, src: true, alt: true });
    			button_nodes.forEach(detach_dev);
    			div0_nodes.forEach(detach_dev);
    			t0 = claim_space(div3_nodes);
    			div2 = claim_element(div3_nodes, "DIV", { class: true });
    			var div2_nodes = children(div2);

    			div1 = claim_element(div2_nodes, "DIV", {
    				class: true,
    				role: true,
    				"aria-orientation": true,
    				"aria-labelledby": true
    			});

    			var div1_nodes = children(div1);
    			a0 = claim_element(div1_nodes, "A", { href: true, class: true });
    			var a0_nodes = children(a0);
    			t1 = claim_text(a0_nodes, "Your Profile");
    			a0_nodes.forEach(detach_dev);
    			t2 = claim_space(div1_nodes);
    			a1 = claim_element(div1_nodes, "A", { href: true, class: true });
    			var a1_nodes = children(a1);
    			t3 = claim_text(a1_nodes, "Settings");
    			a1_nodes.forEach(detach_dev);
    			t4 = claim_space(div1_nodes);
    			a2 = claim_element(div1_nodes, "A", { href: true, class: true });
    			var a2_nodes = children(a2);
    			t5 = claim_text(a2_nodes, "Sign out");
    			a2_nodes.forEach(detach_dev);
    			div1_nodes.forEach(detach_dev);
    			div2_nodes.forEach(detach_dev);
    			div3_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(img, "class", "h-8 w-8 rounded-full");
    			if (img.src !== (img_src_value = "http://localhost/doc-view/public/img/avatars/p5.png")) attr_dev(img, "src", img_src_value);
    			attr_dev(img, "alt", "");
    			add_location(img, file$2, 124, 16, 4700);
    			attr_dev(button, "class", "flex text-sm border-2 border-black rounded-full\r\n                focus:outline-none focus:border-red-500 transition duration-150\r\n                ease-in-out");
    			attr_dev(button, "id", "user-menu");
    			attr_dev(button, "aria-label", "User menu");
    			attr_dev(button, "aria-haspopup", "true");
    			add_location(button, file$2, 116, 14, 4297);
    			add_location(div0, file$2, 115, 12, 4276);
    			attr_dev(a0, "href", "#");
    			attr_dev(a0, "class", "block px-4 py-2 text-sm leading-5 text-gray-700\r\n                  hover:bg-gray-100 focus:outline-none focus:bg-gray-100\r\n                  transition duration-150 ease-in-out");
    			add_location(a0, file$2, 148, 16, 5708);
    			attr_dev(a1, "href", "#");
    			attr_dev(a1, "class", "block px-4 py-2 text-sm leading-5 text-gray-700\r\n                  hover:bg-gray-100 focus:outline-none focus:bg-gray-100\r\n                  transition duration-150 ease-in-out");
    			add_location(a1, file$2, 155, 16, 6015);
    			attr_dev(a2, "href", "#");
    			attr_dev(a2, "class", "block px-4 py-2 text-sm leading-5 text-gray-700\r\n                  hover:bg-gray-100 focus:outline-none focus:bg-gray-100\r\n                  transition duration-150 ease-in-out");
    			add_location(a2, file$2, 162, 16, 6318);
    			attr_dev(div1, "class", "py-1 rounded-md bg-white shadow-xs");
    			attr_dev(div1, "role", "menu");
    			attr_dev(div1, "aria-orientation", "vertical");
    			attr_dev(div1, "aria-labelledby", "user-menu");
    			add_location(div1, file$2, 143, 14, 5506);
    			attr_dev(div2, "class", div2_class_value = "origin-top-right absolute right-0 mt-2 w-48 rounded-md\r\n              shadow-lg " + /*toggleDisplay*/ ctx[2][/*isprofileDropdown*/ ctx[0]]);
    			add_location(div2, file$2, 140, 12, 5347);
    			attr_dev(div3, "class", "ml-3 relative");
    			add_location(div3, file$2, 114, 10, 4235);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div3, anchor);
    			append_dev(div3, div0);
    			append_dev(div0, button);
    			append_dev(button, img);
    			append_dev(div3, t0);
    			append_dev(div3, div2);
    			append_dev(div2, div1);
    			append_dev(div1, a0);
    			append_dev(a0, t1);
    			append_dev(div1, t2);
    			append_dev(div1, a1);
    			append_dev(a1, t3);
    			append_dev(div1, t4);
    			append_dev(div1, a2);
    			append_dev(a2, t5);

    			if (!mounted) {
    				dispose = listen_dev(button, "click", /*click_handler_1*/ ctx[4], false, false, false);
    				mounted = true;
    			}
    		},
    		p: function update(ctx, dirty) {
    			if (dirty & /*isprofileDropdown*/ 1 && div2_class_value !== (div2_class_value = "origin-top-right absolute right-0 mt-2 w-48 rounded-md\r\n              shadow-lg " + /*toggleDisplay*/ ctx[2][/*isprofileDropdown*/ ctx[0]])) {
    				attr_dev(div2, "class", div2_class_value);
    			}
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div3);
    			mounted = false;
    			dispose();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot_4.name,
    		type: "slot",
    		source: "(113:8) <ClickOutside on:clickoutside=\\\"{() => (isprofileDropdown = 0)}\\\">",
    		ctx
    	});

    	return block;
    }

    // (179:2) {#if ismobileMenuOpen}
    function create_if_block$1(ctx) {
    	let div;
    	let p0;
    	let t0;
    	let p1;
    	let t1;
    	let p2;
    	let t2;
    	let p3;
    	let div_transition;
    	let current;

    	const navlink0 = new NavLink({
    			props: {
    				to: "orders",
    				$$slots: { default: [create_default_slot_3] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const navlink1 = new NavLink({
    			props: {
    				to: "/",
    				$$slots: { default: [create_default_slot_2] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const navlink2 = new NavLink({
    			props: {
    				to: "/",
    				$$slots: { default: [create_default_slot_1] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const navlink3 = new NavLink({
    			props: {
    				to: "orders",
    				$$slots: { default: [create_default_slot$1] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const block = {
    		c: function create() {
    			div = element("div");
    			p0 = element("p");
    			create_component(navlink0.$$.fragment);
    			t0 = space();
    			p1 = element("p");
    			create_component(navlink1.$$.fragment);
    			t1 = space();
    			p2 = element("p");
    			create_component(navlink2.$$.fragment);
    			t2 = space();
    			p3 = element("p");
    			create_component(navlink3.$$.fragment);
    			this.h();
    		},
    		l: function claim(nodes) {
    			div = claim_element(nodes, "DIV", { class: true });
    			var div_nodes = children(div);
    			p0 = claim_element(div_nodes, "P", { class: true });
    			var p0_nodes = children(p0);
    			claim_component(navlink0.$$.fragment, p0_nodes);
    			p0_nodes.forEach(detach_dev);
    			t0 = claim_space(div_nodes);
    			p1 = claim_element(div_nodes, "P", { class: true });
    			var p1_nodes = children(p1);
    			claim_component(navlink1.$$.fragment, p1_nodes);
    			p1_nodes.forEach(detach_dev);
    			t1 = claim_space(div_nodes);
    			p2 = claim_element(div_nodes, "P", { class: true });
    			var p2_nodes = children(p2);
    			claim_component(navlink2.$$.fragment, p2_nodes);
    			p2_nodes.forEach(detach_dev);
    			t2 = claim_space(div_nodes);
    			p3 = claim_element(div_nodes, "P", { class: true });
    			var p3_nodes = children(p3);
    			claim_component(navlink3.$$.fragment, p3_nodes);
    			p3_nodes.forEach(detach_dev);
    			div_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(p0, "class", "block px-3 py-2 rounded-md text-sm");
    			add_location(p0, file$2, 182, 6, 6859);
    			attr_dev(p1, "class", "mt-3 block px-3 py-2 rounded-md text-sm");
    			add_location(p1, file$2, 185, 6, 6972);
    			attr_dev(p2, "class", "mt-3 block px-3 py-2 rounded-md text-sm");
    			add_location(p2, file$2, 188, 6, 7086);
    			attr_dev(p3, "class", "mt-3 block px-3 py-2 rounded-md text-sm");
    			add_location(p3, file$2, 191, 6, 7198);
    			attr_dev(div, "class", "px-2 pt-2 pb-3 sm:hidden");
    			add_location(div, file$2, 179, 4, 6760);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div, anchor);
    			append_dev(div, p0);
    			mount_component(navlink0, p0, null);
    			append_dev(div, t0);
    			append_dev(div, p1);
    			mount_component(navlink1, p1, null);
    			append_dev(div, t1);
    			append_dev(div, p2);
    			mount_component(navlink2, p2, null);
    			append_dev(div, t2);
    			append_dev(div, p3);
    			mount_component(navlink3, p3, null);
    			current = true;
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(navlink0.$$.fragment, local);
    			transition_in(navlink1.$$.fragment, local);
    			transition_in(navlink2.$$.fragment, local);
    			transition_in(navlink3.$$.fragment, local);

    			add_render_callback(() => {
    				if (!div_transition) div_transition = create_bidirectional_transition(div, slide, { duration: 100 }, true);
    				div_transition.run(1);
    			});

    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(navlink0.$$.fragment, local);
    			transition_out(navlink1.$$.fragment, local);
    			transition_out(navlink2.$$.fragment, local);
    			transition_out(navlink3.$$.fragment, local);
    			if (!div_transition) div_transition = create_bidirectional_transition(div, slide, { duration: 100 }, false);
    			div_transition.run(0);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div);
    			destroy_component(navlink0);
    			destroy_component(navlink1);
    			destroy_component(navlink2);
    			destroy_component(navlink3);
    			if (detaching && div_transition) div_transition.end();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block$1.name,
    		type: "if",
    		source: "(179:2) {#if ismobileMenuOpen}",
    		ctx
    	});

    	return block;
    }

    // (184:8) <NavLink to="orders">
    function create_default_slot_3(ctx) {
    	let t;

    	const block = {
    		c: function create() {
    			t = text("Orders");
    		},
    		l: function claim(nodes) {
    			t = claim_text(nodes, "Orders");
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, t, anchor);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(t);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot_3.name,
    		type: "slot",
    		source: "(184:8) <NavLink to=\\\"orders\\\">",
    		ctx
    	});

    	return block;
    }

    // (187:8) <NavLink to="/">
    function create_default_slot_2(ctx) {
    	let t;

    	const block = {
    		c: function create() {
    			t = text("Clients");
    		},
    		l: function claim(nodes) {
    			t = claim_text(nodes, "Clients");
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, t, anchor);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(t);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot_2.name,
    		type: "slot",
    		source: "(187:8) <NavLink to=\\\"/\\\">",
    		ctx
    	});

    	return block;
    }

    // (190:8) <NavLink to="/">
    function create_default_slot_1(ctx) {
    	let t;

    	const block = {
    		c: function create() {
    			t = text("Leads");
    		},
    		l: function claim(nodes) {
    			t = claim_text(nodes, "Leads");
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, t, anchor);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(t);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot_1.name,
    		type: "slot",
    		source: "(190:8) <NavLink to=\\\"/\\\">",
    		ctx
    	});

    	return block;
    }

    // (193:8) <NavLink to="orders">
    function create_default_slot$1(ctx) {
    	let t;

    	const block = {
    		c: function create() {
    			t = text("Revenue + Stats");
    		},
    		l: function claim(nodes) {
    			t = claim_text(nodes, "Revenue + Stats");
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, t, anchor);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(t);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot$1.name,
    		type: "slot",
    		source: "(193:8) <NavLink to=\\\"orders\\\">",
    		ctx
    	});

    	return block;
    }

    function create_fragment$6(ctx) {
    	let link;
    	let t0;
    	let nav;
    	let div8;
    	let div7;
    	let div0;
    	let button;
    	let svg0;
    	let path0;
    	let svg0_class_value;
    	let t1;
    	let svg1;
    	let path1;
    	let svg1_class_value;
    	let t2;
    	let div5;
    	let div1;
    	let img0;
    	let img0_src_value;
    	let t3;
    	let img1;
    	let img1_src_value;
    	let t4;
    	let div4;
    	let div3;
    	let t5;
    	let t6;
    	let t7;
    	let t8;
    	let div2;
    	let span;
    	let t9;
    	let t10;
    	let ul;
    	let li0;
    	let t11;
    	let li1;
    	let t12;
    	let li2;
    	let t13;
    	let li3;
    	let t14;
    	let div6;
    	let t15;
    	let current;
    	let mounted;
    	let dispose;

    	const navlink0 = new NavLink({
    			props: {
    				to: "orders",
    				$$slots: { default: [create_default_slot_12] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const navlink1 = new NavLink({
    			props: {
    				to: "clients",
    				$$slots: { default: [create_default_slot_11] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const navlink2 = new NavLink({
    			props: {
    				to: "leads",
    				$$slots: { default: [create_default_slot_10] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const navlink3 = new NavLink({
    			props: {
    				to: "clients",
    				$$slots: { default: [create_default_slot_9] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const navlink4 = new NavLink({
    			props: {
    				to: "collections/bww",
    				$$slots: { default: [create_default_slot_8] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const navlink5 = new NavLink({
    			props: {
    				to: "collections/itec",
    				$$slots: { default: [create_default_slot_7] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const navlink6 = new NavLink({
    			props: {
    				to: "collections/thread",
    				$$slots: { default: [create_default_slot_6] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const navlink7 = new NavLink({
    			props: {
    				to: "collections/pending",
    				$$slots: { default: [create_default_slot_5] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const clickoutside = new Src({
    			props: {
    				$$slots: { default: [create_default_slot_4] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	clickoutside.$on("clickoutside", /*clickoutside_handler*/ ctx[5]);
    	let if_block = /*ismobileMenuOpen*/ ctx[1] && create_if_block$1(ctx);

    	const block = {
    		c: function create() {
    			link = element("link");
    			t0 = space();
    			nav = element("nav");
    			div8 = element("div");
    			div7 = element("div");
    			div0 = element("div");
    			button = element("button");
    			svg0 = svg_element("svg");
    			path0 = svg_element("path");
    			t1 = space();
    			svg1 = svg_element("svg");
    			path1 = svg_element("path");
    			t2 = space();
    			div5 = element("div");
    			div1 = element("div");
    			img0 = element("img");
    			t3 = space();
    			img1 = element("img");
    			t4 = space();
    			div4 = element("div");
    			div3 = element("div");
    			create_component(navlink0.$$.fragment);
    			t5 = space();
    			create_component(navlink1.$$.fragment);
    			t6 = space();
    			create_component(navlink2.$$.fragment);
    			t7 = space();
    			create_component(navlink3.$$.fragment);
    			t8 = space();
    			div2 = element("div");
    			span = element("span");
    			t9 = text("Collection");
    			t10 = space();
    			ul = element("ul");
    			li0 = element("li");
    			create_component(navlink4.$$.fragment);
    			t11 = space();
    			li1 = element("li");
    			create_component(navlink5.$$.fragment);
    			t12 = space();
    			li2 = element("li");
    			create_component(navlink6.$$.fragment);
    			t13 = space();
    			li3 = element("li");
    			create_component(navlink7.$$.fragment);
    			t14 = space();
    			div6 = element("div");
    			create_component(clickoutside.$$.fragment);
    			t15 = space();
    			if (if_block) if_block.c();
    			this.h();
    		},
    		l: function claim(nodes) {
    			const head_nodes = query_selector_all("[data-svelte=\"svelte-8x1o6n\"]", document.head);
    			link = claim_element(head_nodes, "LINK", { href: true, rel: true });
    			head_nodes.forEach(detach_dev);
    			t0 = claim_space(nodes);
    			nav = claim_element(nodes, "NAV", { class: true });
    			var nav_nodes = children(nav);
    			div8 = claim_element(nav_nodes, "DIV", { class: true });
    			var div8_nodes = children(div8);
    			div7 = claim_element(div8_nodes, "DIV", { class: true });
    			var div7_nodes = children(div7);
    			div0 = claim_element(div7_nodes, "DIV", { class: true });
    			var div0_nodes = children(div0);

    			button = claim_element(div0_nodes, "BUTTON", {
    				class: true,
    				"aria-label": true,
    				"aria-expanded": true
    			});

    			var button_nodes = children(button);

    			svg0 = claim_element(
    				button_nodes,
    				"svg",
    				{
    					class: true,
    					stroke: true,
    					fill: true,
    					viewBox: true
    				},
    				1
    			);

    			var svg0_nodes = children(svg0);

    			path0 = claim_element(
    				svg0_nodes,
    				"path",
    				{
    					"stroke-linecap": true,
    					"stroke-linejoin": true,
    					"stroke-width": true,
    					d: true
    				},
    				1
    			);

    			children(path0).forEach(detach_dev);
    			svg0_nodes.forEach(detach_dev);
    			t1 = claim_space(button_nodes);

    			svg1 = claim_element(
    				button_nodes,
    				"svg",
    				{
    					class: true,
    					stroke: true,
    					fill: true,
    					viewBox: true
    				},
    				1
    			);

    			var svg1_nodes = children(svg1);

    			path1 = claim_element(
    				svg1_nodes,
    				"path",
    				{
    					"stroke-linecap": true,
    					"stroke-linejoin": true,
    					"stroke-width": true,
    					d: true
    				},
    				1
    			);

    			children(path1).forEach(detach_dev);
    			svg1_nodes.forEach(detach_dev);
    			button_nodes.forEach(detach_dev);
    			div0_nodes.forEach(detach_dev);
    			t2 = claim_space(div7_nodes);
    			div5 = claim_element(div7_nodes, "DIV", { class: true });
    			var div5_nodes = children(div5);
    			div1 = claim_element(div5_nodes, "DIV", { class: true });
    			var div1_nodes = children(div1);
    			img0 = claim_element(div1_nodes, "IMG", { class: true, src: true, alt: true });
    			t3 = claim_space(div1_nodes);
    			img1 = claim_element(div1_nodes, "IMG", { class: true, src: true, alt: true });
    			div1_nodes.forEach(detach_dev);
    			t4 = claim_space(div5_nodes);
    			div4 = claim_element(div5_nodes, "DIV", { class: true });
    			var div4_nodes = children(div4);
    			div3 = claim_element(div4_nodes, "DIV", { class: true });
    			var div3_nodes = children(div3);
    			claim_component(navlink0.$$.fragment, div3_nodes);
    			t5 = claim_space(div3_nodes);
    			claim_component(navlink1.$$.fragment, div3_nodes);
    			t6 = claim_space(div3_nodes);
    			claim_component(navlink2.$$.fragment, div3_nodes);
    			t7 = claim_space(div3_nodes);
    			claim_component(navlink3.$$.fragment, div3_nodes);
    			t8 = claim_space(div3_nodes);
    			div2 = claim_element(div3_nodes, "DIV", { class: true, style: true });
    			var div2_nodes = children(div2);
    			span = claim_element(div2_nodes, "SPAN", { class: true });
    			var span_nodes = children(span);
    			t9 = claim_text(span_nodes, "Collection");
    			span_nodes.forEach(detach_dev);
    			t10 = claim_space(div2_nodes);
    			ul = claim_element(div2_nodes, "UL", { class: true });
    			var ul_nodes = children(ul);
    			li0 = claim_element(ul_nodes, "LI", { class: true });
    			var li0_nodes = children(li0);
    			claim_component(navlink4.$$.fragment, li0_nodes);
    			li0_nodes.forEach(detach_dev);
    			t11 = claim_space(ul_nodes);
    			li1 = claim_element(ul_nodes, "LI", { class: true });
    			var li1_nodes = children(li1);
    			claim_component(navlink5.$$.fragment, li1_nodes);
    			li1_nodes.forEach(detach_dev);
    			t12 = claim_space(ul_nodes);
    			li2 = claim_element(ul_nodes, "LI", { class: true });
    			var li2_nodes = children(li2);
    			claim_component(navlink6.$$.fragment, li2_nodes);
    			li2_nodes.forEach(detach_dev);
    			t13 = claim_space(ul_nodes);
    			li3 = claim_element(ul_nodes, "LI", { class: true });
    			var li3_nodes = children(li3);
    			claim_component(navlink7.$$.fragment, li3_nodes);
    			li3_nodes.forEach(detach_dev);
    			ul_nodes.forEach(detach_dev);
    			div2_nodes.forEach(detach_dev);
    			div3_nodes.forEach(detach_dev);
    			div4_nodes.forEach(detach_dev);
    			div5_nodes.forEach(detach_dev);
    			t14 = claim_space(div7_nodes);
    			div6 = claim_element(div7_nodes, "DIV", { class: true });
    			var div6_nodes = children(div6);
    			claim_component(clickoutside.$$.fragment, div6_nodes);
    			div6_nodes.forEach(detach_dev);
    			div7_nodes.forEach(detach_dev);
    			div8_nodes.forEach(detach_dev);
    			t15 = claim_space(nav_nodes);
    			if (if_block) if_block.l(nav_nodes);
    			nav_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(link, "href", "https://fonts.googleapis.com/css?family=Gelasio");
    			attr_dev(link, "rel", "stylesheet");
    			add_location(link, file$2, 12, 2, 314);
    			attr_dev(path0, "stroke-linecap", "round");
    			attr_dev(path0, "stroke-linejoin", "round");
    			attr_dev(path0, "stroke-width", "2");
    			attr_dev(path0, "d", "M4 6h16M4 12h16M4 18h16");
    			add_location(path0, file$2, 35, 12, 1321);
    			attr_dev(svg0, "class", svg0_class_value = "" + (/*toggleDisplay*/ ctx[2][+!/*ismobileMenuOpen*/ ctx[1]] + " h-6 w-6"));
    			attr_dev(svg0, "stroke", "currentColor");
    			attr_dev(svg0, "fill", "none");
    			attr_dev(svg0, "viewBox", "0 0 24 24");
    			add_location(svg0, file$2, 30, 10, 1144);
    			attr_dev(path1, "stroke-linecap", "round");
    			attr_dev(path1, "stroke-linejoin", "round");
    			attr_dev(path1, "stroke-width", "2");
    			attr_dev(path1, "d", "M6 18L18 6M6 6l12 12");
    			add_location(path1, file$2, 47, 12, 1735);
    			attr_dev(svg1, "class", svg1_class_value = "" + (/*toggleDisplay*/ ctx[2][/*ismobileMenuOpen*/ ctx[1]] + " h-6 w-6"));
    			attr_dev(svg1, "stroke", "currentColor");
    			attr_dev(svg1, "fill", "none");
    			attr_dev(svg1, "viewBox", "0 0 24 24");
    			add_location(svg1, file$2, 42, 10, 1560);
    			attr_dev(button, "class", "inline-flex items-center justify-center p-2 rounded-md\r\n          text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none\r\n          focus:bg-gray-700 focus:text-white transition duration-150 ease-in-out");
    			attr_dev(button, "aria-label", "Main menu");
    			attr_dev(button, "aria-expanded", "false");
    			add_location(button, file$2, 22, 8, 700);
    			attr_dev(div0, "class", "absolute inset-y-0 left-0 flex items-center sm:hidden");
    			add_location(div0, file$2, 20, 6, 587);
    			attr_dev(img0, "class", "block lg:hidden h-12 w-auto");
    			if (img0.src !== (img0_src_value = "http://localhost/doc-view/public/img/doc-logo-light.png")) attr_dev(img0, "src", img0_src_value);
    			attr_dev(img0, "alt", "Workflow logo");
    			add_location(img0, file$2, 59, 10, 2110);
    			attr_dev(img1, "class", "hidden lg:block h-12 w-auto");
    			if (img1.src !== (img1_src_value = "http://localhost/doc-view/pubic/img/doc-logo-light.png")) attr_dev(img1, "src", img1_src_value);
    			attr_dev(img1, "alt", "Workflow logo");
    			add_location(img1, file$2, 63, 10, 2286);
    			attr_dev(div1, "class", "flex-shrink-0");
    			add_location(div1, file$2, 58, 8, 2071);
    			attr_dev(span, "class", "ml-4 px-3 py-3 rounded-md text-base font-medium leading-5\r\n                text-gray-900 hover:bg-gray-200 focus:outline-none\r\n                focus:text-white focus:bg-gray-400 transition duration-150\r\n                ease-in-out");
    			add_location(span, file$2, 81, 14, 2898);
    			attr_dev(li0, "class", "py-2 pr-3 bg-gray-100");
    			add_location(li0, file$2, 91, 16, 3353);
    			attr_dev(li1, "class", "py-2 bg-gray-100");
    			add_location(li1, file$2, 94, 16, 3495);
    			attr_dev(li2, "class", "py-2 bg-gray-100");
    			add_location(li2, file$2, 97, 16, 3630);
    			attr_dev(li3, "class", "py-2 bg-gray-100");
    			add_location(li3, file$2, 100, 16, 3769);
    			attr_dev(ul, "class", "dropdown-menu px-3 pt-4 absolute hidden text-gray-900\r\n                rounded svelte-1x0milc");
    			add_location(ul, file$2, 88, 14, 3227);
    			attr_dev(div2, "class", "dropdown inline-block relative py-3 svelte-1x0milc");
    			set_style(div2, "margin-top", "-2px");
    			add_location(div2, file$2, 78, 12, 2778);
    			attr_dev(div3, "class", "flex");
    			add_location(div3, file$2, 69, 10, 2524);
    			attr_dev(div4, "class", "hidden sm:block sm:ml-6");
    			add_location(div4, file$2, 68, 8, 2475);
    			attr_dev(div5, "class", "flex-1 flex items-center justify-center sm:items-stretch\r\n        sm:justify-start");
    			add_location(div5, file$2, 55, 6, 1956);
    			attr_dev(div6, "class", "absolute inset-y-0 right-0 flex items-center pr-2 sm:static\r\n        sm:inset-auto sm:ml-6 sm:pr-0");
    			add_location(div6, file$2, 108, 6, 3989);
    			attr_dev(div7, "class", "relative flex items-center justify-between h-16");
    			add_location(div7, file$2, 19, 4, 518);
    			attr_dev(div8, "class", "max-w-7xl mx-auto px-2 sm:px-6 lg:px-8");
    			add_location(div8, file$2, 18, 2, 460);
    			attr_dev(nav, "class", "bg-gray-100 shadow");
    			add_location(nav, file$2, 17, 0, 424);
    		},
    		m: function mount(target, anchor) {
    			append_dev(document.head, link);
    			insert_dev(target, t0, anchor);
    			insert_dev(target, nav, anchor);
    			append_dev(nav, div8);
    			append_dev(div8, div7);
    			append_dev(div7, div0);
    			append_dev(div0, button);
    			append_dev(button, svg0);
    			append_dev(svg0, path0);
    			append_dev(button, t1);
    			append_dev(button, svg1);
    			append_dev(svg1, path1);
    			append_dev(div7, t2);
    			append_dev(div7, div5);
    			append_dev(div5, div1);
    			append_dev(div1, img0);
    			append_dev(div1, t3);
    			append_dev(div1, img1);
    			append_dev(div5, t4);
    			append_dev(div5, div4);
    			append_dev(div4, div3);
    			mount_component(navlink0, div3, null);
    			append_dev(div3, t5);
    			mount_component(navlink1, div3, null);
    			append_dev(div3, t6);
    			mount_component(navlink2, div3, null);
    			append_dev(div3, t7);
    			mount_component(navlink3, div3, null);
    			append_dev(div3, t8);
    			append_dev(div3, div2);
    			append_dev(div2, span);
    			append_dev(span, t9);
    			append_dev(div2, t10);
    			append_dev(div2, ul);
    			append_dev(ul, li0);
    			mount_component(navlink4, li0, null);
    			append_dev(ul, t11);
    			append_dev(ul, li1);
    			mount_component(navlink5, li1, null);
    			append_dev(ul, t12);
    			append_dev(ul, li2);
    			mount_component(navlink6, li2, null);
    			append_dev(ul, t13);
    			append_dev(ul, li3);
    			mount_component(navlink7, li3, null);
    			append_dev(div7, t14);
    			append_dev(div7, div6);
    			mount_component(clickoutside, div6, null);
    			append_dev(nav, t15);
    			if (if_block) if_block.m(nav, null);
    			current = true;

    			if (!mounted) {
    				dispose = listen_dev(button, "click", /*click_handler*/ ctx[3], false, false, false);
    				mounted = true;
    			}
    		},
    		p: function update(ctx, [dirty]) {
    			if (!current || dirty & /*ismobileMenuOpen*/ 2 && svg0_class_value !== (svg0_class_value = "" + (/*toggleDisplay*/ ctx[2][+!/*ismobileMenuOpen*/ ctx[1]] + " h-6 w-6"))) {
    				attr_dev(svg0, "class", svg0_class_value);
    			}

    			if (!current || dirty & /*ismobileMenuOpen*/ 2 && svg1_class_value !== (svg1_class_value = "" + (/*toggleDisplay*/ ctx[2][/*ismobileMenuOpen*/ ctx[1]] + " h-6 w-6"))) {
    				attr_dev(svg1, "class", svg1_class_value);
    			}

    			const navlink0_changes = {};

    			if (dirty & /*$$scope*/ 64) {
    				navlink0_changes.$$scope = { dirty, ctx };
    			}

    			navlink0.$set(navlink0_changes);
    			const navlink1_changes = {};

    			if (dirty & /*$$scope*/ 64) {
    				navlink1_changes.$$scope = { dirty, ctx };
    			}

    			navlink1.$set(navlink1_changes);
    			const navlink2_changes = {};

    			if (dirty & /*$$scope*/ 64) {
    				navlink2_changes.$$scope = { dirty, ctx };
    			}

    			navlink2.$set(navlink2_changes);
    			const navlink3_changes = {};

    			if (dirty & /*$$scope*/ 64) {
    				navlink3_changes.$$scope = { dirty, ctx };
    			}

    			navlink3.$set(navlink3_changes);
    			const navlink4_changes = {};

    			if (dirty & /*$$scope*/ 64) {
    				navlink4_changes.$$scope = { dirty, ctx };
    			}

    			navlink4.$set(navlink4_changes);
    			const navlink5_changes = {};

    			if (dirty & /*$$scope*/ 64) {
    				navlink5_changes.$$scope = { dirty, ctx };
    			}

    			navlink5.$set(navlink5_changes);
    			const navlink6_changes = {};

    			if (dirty & /*$$scope*/ 64) {
    				navlink6_changes.$$scope = { dirty, ctx };
    			}

    			navlink6.$set(navlink6_changes);
    			const navlink7_changes = {};

    			if (dirty & /*$$scope*/ 64) {
    				navlink7_changes.$$scope = { dirty, ctx };
    			}

    			navlink7.$set(navlink7_changes);
    			const clickoutside_changes = {};

    			if (dirty & /*$$scope, isprofileDropdown*/ 65) {
    				clickoutside_changes.$$scope = { dirty, ctx };
    			}

    			clickoutside.$set(clickoutside_changes);

    			if (/*ismobileMenuOpen*/ ctx[1]) {
    				if (if_block) {
    					if (dirty & /*ismobileMenuOpen*/ 2) {
    						transition_in(if_block, 1);
    					}
    				} else {
    					if_block = create_if_block$1(ctx);
    					if_block.c();
    					transition_in(if_block, 1);
    					if_block.m(nav, null);
    				}
    			} else if (if_block) {
    				group_outros();

    				transition_out(if_block, 1, 1, () => {
    					if_block = null;
    				});

    				check_outros();
    			}
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(navlink0.$$.fragment, local);
    			transition_in(navlink1.$$.fragment, local);
    			transition_in(navlink2.$$.fragment, local);
    			transition_in(navlink3.$$.fragment, local);
    			transition_in(navlink4.$$.fragment, local);
    			transition_in(navlink5.$$.fragment, local);
    			transition_in(navlink6.$$.fragment, local);
    			transition_in(navlink7.$$.fragment, local);
    			transition_in(clickoutside.$$.fragment, local);
    			transition_in(if_block);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(navlink0.$$.fragment, local);
    			transition_out(navlink1.$$.fragment, local);
    			transition_out(navlink2.$$.fragment, local);
    			transition_out(navlink3.$$.fragment, local);
    			transition_out(navlink4.$$.fragment, local);
    			transition_out(navlink5.$$.fragment, local);
    			transition_out(navlink6.$$.fragment, local);
    			transition_out(navlink7.$$.fragment, local);
    			transition_out(clickoutside.$$.fragment, local);
    			transition_out(if_block);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			detach_dev(link);
    			if (detaching) detach_dev(t0);
    			if (detaching) detach_dev(nav);
    			destroy_component(navlink0);
    			destroy_component(navlink1);
    			destroy_component(navlink2);
    			destroy_component(navlink3);
    			destroy_component(navlink4);
    			destroy_component(navlink5);
    			destroy_component(navlink6);
    			destroy_component(navlink7);
    			destroy_component(clickoutside);
    			if (if_block) if_block.d();
    			mounted = false;
    			dispose();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$6.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$6($$self, $$props, $$invalidate) {
    	let isprofileDropdown = 0;
    	let ismobileMenuOpen = 0;
    	let toggleDisplay = { 0: "hidden", 1: "block" };
    	const writable_props = [];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console.warn(`<NavBar> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("NavBar", $$slots, []);
    	const click_handler = () => $$invalidate(1, ismobileMenuOpen = ismobileMenuOpen ? 0 : 1);
    	const click_handler_1 = () => $$invalidate(0, isprofileDropdown = isprofileDropdown ? 0 : 1);
    	const clickoutside_handler = () => $$invalidate(0, isprofileDropdown = 0);

    	$$self.$capture_state = () => ({
    		NavLink,
    		slide,
    		ClickOutside: Src,
    		isprofileDropdown,
    		ismobileMenuOpen,
    		toggleDisplay
    	});

    	$$self.$inject_state = $$props => {
    		if ("isprofileDropdown" in $$props) $$invalidate(0, isprofileDropdown = $$props.isprofileDropdown);
    		if ("ismobileMenuOpen" in $$props) $$invalidate(1, ismobileMenuOpen = $$props.ismobileMenuOpen);
    		if ("toggleDisplay" in $$props) $$invalidate(2, toggleDisplay = $$props.toggleDisplay);
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	return [
    		isprofileDropdown,
    		ismobileMenuOpen,
    		toggleDisplay,
    		click_handler,
    		click_handler_1,
    		clickoutside_handler
    	];
    }

    class NavBar extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance$6, create_fragment$6, safe_not_equal, {});

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "NavBar",
    			options,
    			id: create_fragment$6.name
    		});
    	}
    }

    /* src\routes\Home.svelte generated by Svelte v3.23.0 */

    const file$3 = "src\\routes\\Home.svelte";

    function create_fragment$7(ctx) {
    	let h1;
    	let t0;
    	let t1;
    	let p;
    	let t2;

    	const block = {
    		c: function create() {
    			h1 = element("h1");
    			t0 = text("Home");
    			t1 = space();
    			p = element("p");
    			t2 = text("Welcome to my website");
    			this.h();
    		},
    		l: function claim(nodes) {
    			h1 = claim_element(nodes, "H1", {});
    			var h1_nodes = children(h1);
    			t0 = claim_text(h1_nodes, "Home");
    			h1_nodes.forEach(detach_dev);
    			t1 = claim_space(nodes);
    			p = claim_element(nodes, "P", {});
    			var p_nodes = children(p);
    			t2 = claim_text(p_nodes, "Welcome to my website");
    			p_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			add_location(h1, file$3, 0, 0, 0);
    			add_location(p, file$3, 1, 0, 15);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, h1, anchor);
    			append_dev(h1, t0);
    			insert_dev(target, t1, anchor);
    			insert_dev(target, p, anchor);
    			append_dev(p, t2);
    		},
    		p: noop,
    		i: noop,
    		o: noop,
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(h1);
    			if (detaching) detach_dev(t1);
    			if (detaching) detach_dev(p);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$7.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$7($$self, $$props) {
    	const writable_props = [];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console.warn(`<Home> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("Home", $$slots, []);
    	return [];
    }

    class Home extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance$7, create_fragment$7, safe_not_equal, {});

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "Home",
    			options,
    			id: create_fragment$7.name
    		});
    	}
    }

    var commonjsGlobal = typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : typeof global !== 'undefined' ? global : typeof self !== 'undefined' ? self : {};

    function unwrapExports (x) {
    	return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, 'default') ? x['default'] : x;
    }

    function createCommonjsModule(fn, module) {
    	return module = { exports: {} }, fn(module, module.exports), module.exports;
    }

    var fuse = createCommonjsModule(function (module, exports) {
    /*!
     * Fuse.js v3.6.1 - Lightweight fuzzy-search (http://fusejs.io)
     * 
     * Copyright (c) 2012-2017 Kirollos Risk (http://kiro.me)
     * All Rights Reserved. Apache Software License 2.0
     * 
     * http://www.apache.org/licenses/LICENSE-2.0
     */
    !function(e,t){module.exports=t();}(commonjsGlobal,function(){return function(e){var t={};function r(n){if(t[n])return t[n].exports;var o=t[n]={i:n,l:!1,exports:{}};return e[n].call(o.exports,o,o.exports,r),o.l=!0,o.exports}return r.m=e,r.c=t,r.d=function(e,t,n){r.o(e,t)||Object.defineProperty(e,t,{enumerable:!0,get:n});},r.r=function(e){"undefined"!=typeof Symbol&&Symbol.toStringTag&&Object.defineProperty(e,Symbol.toStringTag,{value:"Module"}),Object.defineProperty(e,"__esModule",{value:!0});},r.t=function(e,t){if(1&t&&(e=r(e)),8&t)return e;if(4&t&&"object"==typeof e&&e&&e.__esModule)return e;var n=Object.create(null);if(r.r(n),Object.defineProperty(n,"default",{enumerable:!0,value:e}),2&t&&"string"!=typeof e)for(var o in e)r.d(n,o,function(t){return e[t]}.bind(null,o));return n},r.n=function(e){var t=e&&e.__esModule?function(){return e.default}:function(){return e};return r.d(t,"a",t),t},r.o=function(e,t){return Object.prototype.hasOwnProperty.call(e,t)},r.p="",r(r.s=0)}([function(e,t,r){function n(e){return (n="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(e){return typeof e}:function(e){return e&&"function"==typeof Symbol&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e})(e)}function o(e,t){for(var r=0;r<t.length;r++){var n=t[r];n.enumerable=n.enumerable||!1,n.configurable=!0,"value"in n&&(n.writable=!0),Object.defineProperty(e,n.key,n);}}var i=r(1),a=r(7),s=a.get,c=(a.deepValue,a.isArray),h=function(){function e(t,r){var n=r.location,o=void 0===n?0:n,i=r.distance,a=void 0===i?100:i,c=r.threshold,h=void 0===c?.6:c,l=r.maxPatternLength,u=void 0===l?32:l,f=r.caseSensitive,v=void 0!==f&&f,p=r.tokenSeparator,d=void 0===p?/ +/g:p,g=r.findAllMatches,y=void 0!==g&&g,m=r.minMatchCharLength,k=void 0===m?1:m,b=r.id,S=void 0===b?null:b,x=r.keys,M=void 0===x?[]:x,_=r.shouldSort,w=void 0===_||_,L=r.getFn,A=void 0===L?s:L,O=r.sortFn,C=void 0===O?function(e,t){return e.score-t.score}:O,j=r.tokenize,P=void 0!==j&&j,I=r.matchAllTokens,F=void 0!==I&&I,T=r.includeMatches,N=void 0!==T&&T,z=r.includeScore,E=void 0!==z&&z,W=r.verbose,K=void 0!==W&&W;!function(e,t){if(!(e instanceof t))throw new TypeError("Cannot call a class as a function")}(this,e),this.options={location:o,distance:a,threshold:h,maxPatternLength:u,isCaseSensitive:v,tokenSeparator:d,findAllMatches:y,minMatchCharLength:k,id:S,keys:M,includeMatches:N,includeScore:E,shouldSort:w,getFn:A,sortFn:C,verbose:K,tokenize:P,matchAllTokens:F},this.setCollection(t),this._processKeys(M);}var t,r;return t=e,(r=[{key:"setCollection",value:function(e){return this.list=e,e}},{key:"_processKeys",value:function(e){if(this._keyWeights={},this._keyNames=[],e.length&&"string"==typeof e[0])for(var t=0,r=e.length;t<r;t+=1){var n=e[t];this._keyWeights[n]=1,this._keyNames.push(n);}else {for(var a=0,s=0,c=e.length;s<c;s+=1){var h=e[s];if(!h.hasOwnProperty("name"))throw new Error('Missing "name" property in key object');var l=h.name;if(this._keyNames.push(l),!h.hasOwnProperty("weight"))throw new Error('Missing "weight" property in key object');var u=h.weight;if(u<0||u>1)throw new Error('"weight" property in key must bein the range of [0, 1)');this._keyWeights[l]=u,a+=u;}if(a>1)throw new Error("Total of weights cannot exceed 1")}}},{key:"search",value:function(e){var t=arguments.length>1&&void 0!==arguments[1]?arguments[1]:{limit:!1};this._log('---------\nSearch pattern: "'.concat(e,'"'));var r=this._prepareSearchers(e),n=r.tokenSearchers,o=r.fullSearcher,i=this._search(n,o);return this._computeScore(i),this.options.shouldSort&&this._sort(i),t.limit&&"number"==typeof t.limit&&(i=i.slice(0,t.limit)),this._format(i)}},{key:"_prepareSearchers",value:function(){var e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:"",t=[];if(this.options.tokenize)for(var r=e.split(this.options.tokenSeparator),n=0,o=r.length;n<o;n+=1)t.push(new i(r[n],this.options));return {tokenSearchers:t,fullSearcher:new i(e,this.options)}}},{key:"_search",value:function(){var e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:[],t=arguments.length>1?arguments[1]:void 0,r=this.list,n={},o=[];if("string"==typeof r[0]){for(var i=0,a=r.length;i<a;i+=1)this._analyze({key:"",value:r[i],record:i,index:i},{resultMap:n,results:o,tokenSearchers:e,fullSearcher:t});return o}for(var s=0,c=r.length;s<c;s+=1)for(var h=r[s],l=0,u=this._keyNames.length;l<u;l+=1){var f=this._keyNames[l];this._analyze({key:f,value:this.options.getFn(h,f),record:h,index:s},{resultMap:n,results:o,tokenSearchers:e,fullSearcher:t});}return o}},{key:"_analyze",value:function(e,t){var r=this,n=e.key,o=e.arrayIndex,i=void 0===o?-1:o,a=e.value,s=e.record,h=e.index,l=t.tokenSearchers,u=void 0===l?[]:l,f=t.fullSearcher,v=t.resultMap,p=void 0===v?{}:v,d=t.results,g=void 0===d?[]:d;!function e(t,o,i,a){if(null!=o)if("string"==typeof o){var s=!1,h=-1,l=0;r._log("\nKey: ".concat(""===n?"--":n));var v=f.search(o);if(r._log('Full text: "'.concat(o,'", score: ').concat(v.score)),r.options.tokenize){for(var d=o.split(r.options.tokenSeparator),y=d.length,m=[],k=0,b=u.length;k<b;k+=1){var S=u[k];r._log('\nPattern: "'.concat(S.pattern,'"'));for(var x=!1,M=0;M<y;M+=1){var _=d[M],w=S.search(_),L={};w.isMatch?(L[_]=w.score,s=!0,x=!0,m.push(w.score)):(L[_]=1,r.options.matchAllTokens||m.push(1)),r._log('Token: "'.concat(_,'", score: ').concat(L[_]));}x&&(l+=1);}h=m[0];for(var A=m.length,O=1;O<A;O+=1)h+=m[O];h/=A,r._log("Token score average:",h);}var C=v.score;h>-1&&(C=(C+h)/2),r._log("Score average:",C);var j=!r.options.tokenize||!r.options.matchAllTokens||l>=u.length;if(r._log("\nCheck Matches: ".concat(j)),(s||v.isMatch)&&j){var P={key:n,arrayIndex:t,value:o,score:C};r.options.includeMatches&&(P.matchedIndices=v.matchedIndices);var I=p[a];I?I.output.push(P):(p[a]={item:i,output:[P]},g.push(p[a]));}}else if(c(o))for(var F=0,T=o.length;F<T;F+=1)e(F,o[F],i,a);}(i,a,s,h);}},{key:"_computeScore",value:function(e){this._log("\n\nComputing score:\n");for(var t=this._keyWeights,r=!!Object.keys(t).length,n=0,o=e.length;n<o;n+=1){for(var i=e[n],a=i.output,s=a.length,c=1,h=0;h<s;h+=1){var l=a[h],u=l.key,f=r?t[u]:1,v=0===l.score&&t&&t[u]>0?Number.EPSILON:l.score;c*=Math.pow(v,f);}i.score=c,this._log(i);}}},{key:"_sort",value:function(e){this._log("\n\nSorting...."),e.sort(this.options.sortFn);}},{key:"_format",value:function(e){var t=[];if(this.options.verbose){var r=[];this._log("\n\nOutput:\n\n",JSON.stringify(e,function(e,t){if("object"===n(t)&&null!==t){if(-1!==r.indexOf(t))return;r.push(t);}return t},2)),r=null;}var o=[];this.options.includeMatches&&o.push(function(e,t){var r=e.output;t.matches=[];for(var n=0,o=r.length;n<o;n+=1){var i=r[n];if(0!==i.matchedIndices.length){var a={indices:i.matchedIndices,value:i.value};i.key&&(a.key=i.key),i.hasOwnProperty("arrayIndex")&&i.arrayIndex>-1&&(a.arrayIndex=i.arrayIndex),t.matches.push(a);}}}),this.options.includeScore&&o.push(function(e,t){t.score=e.score;});for(var i=0,a=e.length;i<a;i+=1){var s=e[i];if(this.options.id&&(s.item=this.options.getFn(s.item,this.options.id)[0]),o.length){for(var c={item:s.item},h=0,l=o.length;h<l;h+=1)o[h](s,c);t.push(c);}else t.push(s.item);}return t}},{key:"_log",value:function(){var e;this.options.verbose&&(e=console).log.apply(e,arguments);}}])&&o(t.prototype,r),e}();e.exports=h;},function(e,t,r){function n(e,t){for(var r=0;r<t.length;r++){var n=t[r];n.enumerable=n.enumerable||!1,n.configurable=!0,"value"in n&&(n.writable=!0),Object.defineProperty(e,n.key,n);}}var o=r(2),i=r(3),a=r(6),s=function(){function e(t,r){var n=r.location,o=void 0===n?0:n,i=r.distance,s=void 0===i?100:i,c=r.threshold,h=void 0===c?.6:c,l=r.maxPatternLength,u=void 0===l?32:l,f=r.isCaseSensitive,v=void 0!==f&&f,p=r.tokenSeparator,d=void 0===p?/ +/g:p,g=r.findAllMatches,y=void 0!==g&&g,m=r.minMatchCharLength,k=void 0===m?1:m,b=r.includeMatches,S=void 0!==b&&b;!function(e,t){if(!(e instanceof t))throw new TypeError("Cannot call a class as a function")}(this,e),this.options={location:o,distance:s,threshold:h,maxPatternLength:u,isCaseSensitive:v,tokenSeparator:d,findAllMatches:y,includeMatches:S,minMatchCharLength:k},this.pattern=v?t:t.toLowerCase(),this.pattern.length<=u&&(this.patternAlphabet=a(this.pattern));}var t,r;return t=e,(r=[{key:"search",value:function(e){var t=this.options,r=t.isCaseSensitive,n=t.includeMatches;if(r||(e=e.toLowerCase()),this.pattern===e){var a={isMatch:!0,score:0};return n&&(a.matchedIndices=[[0,e.length-1]]),a}var s=this.options,c=s.maxPatternLength,h=s.tokenSeparator;if(this.pattern.length>c)return o(e,this.pattern,h);var l=this.options,u=l.location,f=l.distance,v=l.threshold,p=l.findAllMatches,d=l.minMatchCharLength;return i(e,this.pattern,this.patternAlphabet,{location:u,distance:f,threshold:v,findAllMatches:p,minMatchCharLength:d,includeMatches:n})}}])&&n(t.prototype,r),e}();e.exports=s;},function(e,t){var r=/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g;e.exports=function(e,t){var n=arguments.length>2&&void 0!==arguments[2]?arguments[2]:/ +/g,o=new RegExp(t.replace(r,"\\$&").replace(n,"|")),i=e.match(o),a=!!i,s=[];if(a)for(var c=0,h=i.length;c<h;c+=1){var l=i[c];s.push([e.indexOf(l),l.length-1]);}return {score:a?.5:1,isMatch:a,matchedIndices:s}};},function(e,t,r){var n=r(4),o=r(5);e.exports=function(e,t,r,i){for(var a=i.location,s=void 0===a?0:a,c=i.distance,h=void 0===c?100:c,l=i.threshold,u=void 0===l?.6:l,f=i.findAllMatches,v=void 0!==f&&f,p=i.minMatchCharLength,d=void 0===p?1:p,g=i.includeMatches,y=void 0!==g&&g,m=s,k=e.length,b=u,S=e.indexOf(t,m),x=t.length,M=[],_=0;_<k;_+=1)M[_]=0;if(-1!==S){var w=n(t,{errors:0,currentLocation:S,expectedLocation:m,distance:h});if(b=Math.min(w,b),-1!==(S=e.lastIndexOf(t,m+x))){var L=n(t,{errors:0,currentLocation:S,expectedLocation:m,distance:h});b=Math.min(L,b);}}S=-1;for(var A=[],O=1,C=x+k,j=1<<(x<=31?x-1:30),P=0;P<x;P+=1){for(var I=0,F=C;I<F;){n(t,{errors:P,currentLocation:m+F,expectedLocation:m,distance:h})<=b?I=F:C=F,F=Math.floor((C-I)/2+I);}C=F;var T=Math.max(1,m-F+1),N=v?k:Math.min(m+F,k)+x,z=Array(N+2);z[N+1]=(1<<P)-1;for(var E=N;E>=T;E-=1){var W=E-1,K=r[e.charAt(W)];if(K&&(M[W]=1),z[E]=(z[E+1]<<1|1)&K,0!==P&&(z[E]|=(A[E+1]|A[E])<<1|1|A[E+1]),z[E]&j&&(O=n(t,{errors:P,currentLocation:W,expectedLocation:m,distance:h}))<=b){if(b=O,(S=W)<=m)break;T=Math.max(1,2*m-S);}}if(n(t,{errors:P+1,currentLocation:m,expectedLocation:m,distance:h})>b)break;A=z;}var $={isMatch:S>=0,score:0===O?.001:O};return y&&($.matchedIndices=o(M,d)),$};},function(e,t){e.exports=function(e,t){var r=t.errors,n=void 0===r?0:r,o=t.currentLocation,i=void 0===o?0:o,a=t.expectedLocation,s=void 0===a?0:a,c=t.distance,h=void 0===c?100:c,l=n/e.length,u=Math.abs(s-i);return h?l+u/h:u?1:l};},function(e,t){e.exports=function(){for(var e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:[],t=arguments.length>1&&void 0!==arguments[1]?arguments[1]:1,r=[],n=-1,o=-1,i=0,a=e.length;i<a;i+=1){var s=e[i];s&&-1===n?n=i:s||-1===n||((o=i-1)-n+1>=t&&r.push([n,o]),n=-1);}return e[i-1]&&i-n>=t&&r.push([n,i-1]),r};},function(e,t){e.exports=function(e){for(var t={},r=e.length,n=0;n<r;n+=1)t[e.charAt(n)]=0;for(var o=0;o<r;o+=1)t[e.charAt(o)]|=1<<r-o-1;return t};},function(e,t){var r=function(e){return Array.isArray?Array.isArray(e):"[object Array]"===Object.prototype.toString.call(e)},n=function(e){return null==e?"":function(e){if("string"==typeof e)return e;var t=e+"";return "0"==t&&1/e==-1/0?"-0":t}(e)},o=function(e){return "string"==typeof e},i=function(e){return "number"==typeof e};e.exports={get:function(e,t){var a=[];return function e(t,s){if(s){var c=s.indexOf("."),h=s,l=null;-1!==c&&(h=s.slice(0,c),l=s.slice(c+1));var u=t[h];if(null!=u)if(l||!o(u)&&!i(u))if(r(u))for(var f=0,v=u.length;f<v;f+=1)e(u[f],l);else l&&e(u,l);else a.push(n(u));}else a.push(t);}(e,t),a},isArray:r,isString:o,isNum:i,toString:n};}])});
    });

    var Fuse = unwrapExports(fuse);
    var fuse_1 = fuse.Fuse;

    /* node_modules\svelte-icons\components\IconBase.svelte generated by Svelte v3.23.0 */

    const file$4 = "node_modules\\svelte-icons\\components\\IconBase.svelte";

    // (18:2) {#if title}
    function create_if_block$2(ctx) {
    	let title_1;
    	let t;

    	const block = {
    		c: function create() {
    			title_1 = svg_element("title");
    			t = text(/*title*/ ctx[0]);
    			this.h();
    		},
    		l: function claim(nodes) {
    			title_1 = claim_element(nodes, "title", {}, 1);
    			var title_1_nodes = children(title_1);
    			t = claim_text(title_1_nodes, /*title*/ ctx[0]);
    			title_1_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			add_location(title_1, file$4, 18, 4, 875);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, title_1, anchor);
    			append_dev(title_1, t);
    		},
    		p: function update(ctx, dirty) {
    			if (dirty & /*title*/ 1) set_data_dev(t, /*title*/ ctx[0]);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(title_1);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block$2.name,
    		type: "if",
    		source: "(18:2) {#if title}",
    		ctx
    	});

    	return block;
    }

    function create_fragment$8(ctx) {
    	let svg;
    	let if_block_anchor;
    	let current;
    	let if_block = /*title*/ ctx[0] && create_if_block$2(ctx);
    	const default_slot_template = /*$$slots*/ ctx[3].default;
    	const default_slot = create_slot(default_slot_template, ctx, /*$$scope*/ ctx[2], null);

    	const block = {
    		c: function create() {
    			svg = svg_element("svg");
    			if (if_block) if_block.c();
    			if_block_anchor = empty();
    			if (default_slot) default_slot.c();
    			this.h();
    		},
    		l: function claim(nodes) {
    			svg = claim_element(nodes, "svg", { xmlns: true, viewBox: true, class: true }, 1);
    			var svg_nodes = children(svg);
    			if (if_block) if_block.l(svg_nodes);
    			if_block_anchor = empty();
    			if (default_slot) default_slot.l(svg_nodes);
    			svg_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(svg, "xmlns", "http://www.w3.org/2000/svg");
    			attr_dev(svg, "viewBox", /*viewBox*/ ctx[1]);
    			attr_dev(svg, "class", "svelte-1xk0h9k");
    			add_location(svg, file$4, 16, 0, 806);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, svg, anchor);
    			if (if_block) if_block.m(svg, null);
    			append_dev(svg, if_block_anchor);

    			if (default_slot) {
    				default_slot.m(svg, null);
    			}

    			current = true;
    		},
    		p: function update(ctx, [dirty]) {
    			if (/*title*/ ctx[0]) {
    				if (if_block) {
    					if_block.p(ctx, dirty);
    				} else {
    					if_block = create_if_block$2(ctx);
    					if_block.c();
    					if_block.m(svg, if_block_anchor);
    				}
    			} else if (if_block) {
    				if_block.d(1);
    				if_block = null;
    			}

    			if (default_slot) {
    				if (default_slot.p && dirty & /*$$scope*/ 4) {
    					update_slot(default_slot, default_slot_template, ctx, /*$$scope*/ ctx[2], dirty, null, null);
    				}
    			}

    			if (!current || dirty & /*viewBox*/ 2) {
    				attr_dev(svg, "viewBox", /*viewBox*/ ctx[1]);
    			}
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(default_slot, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(default_slot, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(svg);
    			if (if_block) if_block.d();
    			if (default_slot) default_slot.d(detaching);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$8.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$8($$self, $$props, $$invalidate) {
    	let { title = null } = $$props;
    	let { viewBox } = $$props;
    	const writable_props = ["title", "viewBox"];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console.warn(`<IconBase> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("IconBase", $$slots, ['default']);

    	$$self.$set = $$props => {
    		if ("title" in $$props) $$invalidate(0, title = $$props.title);
    		if ("viewBox" in $$props) $$invalidate(1, viewBox = $$props.viewBox);
    		if ("$$scope" in $$props) $$invalidate(2, $$scope = $$props.$$scope);
    	};

    	$$self.$capture_state = () => ({ title, viewBox });

    	$$self.$inject_state = $$props => {
    		if ("title" in $$props) $$invalidate(0, title = $$props.title);
    		if ("viewBox" in $$props) $$invalidate(1, viewBox = $$props.viewBox);
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	return [title, viewBox, $$scope, $$slots];
    }

    class IconBase extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance$8, create_fragment$8, safe_not_equal, { title: 0, viewBox: 1 });

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "IconBase",
    			options,
    			id: create_fragment$8.name
    		});

    		const { ctx } = this.$$;
    		const props = options.props || {};

    		if (/*viewBox*/ ctx[1] === undefined && !("viewBox" in props)) {
    			console.warn("<IconBase> was created without expected prop 'viewBox'");
    		}
    	}

    	get title() {
    		throw new Error("<IconBase>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set title(value) {
    		throw new Error("<IconBase>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get viewBox() {
    		throw new Error("<IconBase>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set viewBox(value) {
    		throw new Error("<IconBase>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}
    }

    /* node_modules\svelte-icons\fa\FaPrint.svelte generated by Svelte v3.23.0 */
    const file$5 = "node_modules\\svelte-icons\\fa\\FaPrint.svelte";

    // (4:8) <IconBase viewBox="0 0 512 512" {...$$props}>
    function create_default_slot$2(ctx) {
    	let path;

    	const block = {
    		c: function create() {
    			path = svg_element("path");
    			this.h();
    		},
    		l: function claim(nodes) {
    			path = claim_element(nodes, "path", { d: true }, 1);
    			children(path).forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(path, "d", "M448 192V77.25c0-8.49-3.37-16.62-9.37-22.63L393.37 9.37c-6-6-14.14-9.37-22.63-9.37H96C78.33 0 64 14.33 64 32v160c-35.35 0-64 28.65-64 64v112c0 8.84 7.16 16 16 16h48v96c0 17.67 14.33 32 32 32h320c17.67 0 32-14.33 32-32v-96h48c8.84 0 16-7.16 16-16V256c0-35.35-28.65-64-64-64zm-64 256H128v-96h256v96zm0-224H128V64h192v48c0 8.84 7.16 16 16 16h48v96zm48 72c-13.25 0-24-10.75-24-24 0-13.26 10.75-24 24-24s24 10.74 24 24c0 13.25-10.75 24-24 24z");
    			add_location(path, file$5, 4, 10, 153);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, path, anchor);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(path);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot$2.name,
    		type: "slot",
    		source: "(4:8) <IconBase viewBox=\\\"0 0 512 512\\\" {...$$props}>",
    		ctx
    	});

    	return block;
    }

    function create_fragment$9(ctx) {
    	let current;
    	const iconbase_spread_levels = [{ viewBox: "0 0 512 512" }, /*$$props*/ ctx[0]];

    	let iconbase_props = {
    		$$slots: { default: [create_default_slot$2] },
    		$$scope: { ctx }
    	};

    	for (let i = 0; i < iconbase_spread_levels.length; i += 1) {
    		iconbase_props = assign(iconbase_props, iconbase_spread_levels[i]);
    	}

    	const iconbase = new IconBase({ props: iconbase_props, $$inline: true });

    	const block = {
    		c: function create() {
    			create_component(iconbase.$$.fragment);
    		},
    		l: function claim(nodes) {
    			claim_component(iconbase.$$.fragment, nodes);
    		},
    		m: function mount(target, anchor) {
    			mount_component(iconbase, target, anchor);
    			current = true;
    		},
    		p: function update(ctx, [dirty]) {
    			const iconbase_changes = (dirty & /*$$props*/ 1)
    			? get_spread_update(iconbase_spread_levels, [iconbase_spread_levels[0], get_spread_object(/*$$props*/ ctx[0])])
    			: {};

    			if (dirty & /*$$scope*/ 2) {
    				iconbase_changes.$$scope = { dirty, ctx };
    			}

    			iconbase.$set(iconbase_changes);
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(iconbase.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(iconbase.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			destroy_component(iconbase, detaching);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$9.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$9($$self, $$props, $$invalidate) {
    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("FaPrint", $$slots, []);

    	$$self.$set = $$new_props => {
    		$$invalidate(0, $$props = assign(assign({}, $$props), exclude_internal_props($$new_props)));
    	};

    	$$self.$capture_state = () => ({ IconBase });

    	$$self.$inject_state = $$new_props => {
    		$$invalidate(0, $$props = assign(assign({}, $$props), $$new_props));
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	$$props = exclude_internal_props($$props);
    	return [$$props];
    }

    class FaPrint extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance$9, create_fragment$9, safe_not_equal, {});

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "FaPrint",
    			options,
    			id: create_fragment$9.name
    		});
    	}
    }

    /* node_modules\svelte-icons\fa\FaRegFileExcel.svelte generated by Svelte v3.23.0 */
    const file$6 = "node_modules\\svelte-icons\\fa\\FaRegFileExcel.svelte";

    // (4:8) <IconBase viewBox="0 0 384 512" {...$$props}>
    function create_default_slot$3(ctx) {
    	let path;

    	const block = {
    		c: function create() {
    			path = svg_element("path");
    			this.h();
    		},
    		l: function claim(nodes) {
    			path = claim_element(nodes, "path", { d: true }, 1);
    			children(path).forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(path, "d", "M369.9 97.9L286 14C277 5 264.8-.1 252.1-.1H48C21.5 0 0 21.5 0 48v416c0 26.5 21.5 48 48 48h288c26.5 0 48-21.5 48-48V131.9c0-12.7-5.1-25-14.1-34zM332.1 128H256V51.9l76.1 76.1zM48 464V48h160v104c0 13.3 10.7 24 24 24h104v288H48zm212-240h-28.8c-4.4 0-8.4 2.4-10.5 6.3-18 33.1-22.2 42.4-28.6 57.7-13.9-29.1-6.9-17.3-28.6-57.7-2.1-3.9-6.2-6.3-10.6-6.3H124c-9.3 0-15 10-10.4 18l46.3 78-46.3 78c-4.7 8 1.1 18 10.4 18h28.9c4.4 0 8.4-2.4 10.5-6.3 21.7-40 23-45 28.6-57.7 14.9 30.2 5.9 15.9 28.6 57.7 2.1 3.9 6.2 6.3 10.6 6.3H260c9.3 0 15-10 10.4-18L224 320c.7-1.1 30.3-50.5 46.3-78 4.7-8-1.1-18-10.3-18z");
    			add_location(path, file$6, 4, 10, 153);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, path, anchor);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(path);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot$3.name,
    		type: "slot",
    		source: "(4:8) <IconBase viewBox=\\\"0 0 384 512\\\" {...$$props}>",
    		ctx
    	});

    	return block;
    }

    function create_fragment$a(ctx) {
    	let current;
    	const iconbase_spread_levels = [{ viewBox: "0 0 384 512" }, /*$$props*/ ctx[0]];

    	let iconbase_props = {
    		$$slots: { default: [create_default_slot$3] },
    		$$scope: { ctx }
    	};

    	for (let i = 0; i < iconbase_spread_levels.length; i += 1) {
    		iconbase_props = assign(iconbase_props, iconbase_spread_levels[i]);
    	}

    	const iconbase = new IconBase({ props: iconbase_props, $$inline: true });

    	const block = {
    		c: function create() {
    			create_component(iconbase.$$.fragment);
    		},
    		l: function claim(nodes) {
    			claim_component(iconbase.$$.fragment, nodes);
    		},
    		m: function mount(target, anchor) {
    			mount_component(iconbase, target, anchor);
    			current = true;
    		},
    		p: function update(ctx, [dirty]) {
    			const iconbase_changes = (dirty & /*$$props*/ 1)
    			? get_spread_update(iconbase_spread_levels, [iconbase_spread_levels[0], get_spread_object(/*$$props*/ ctx[0])])
    			: {};

    			if (dirty & /*$$scope*/ 2) {
    				iconbase_changes.$$scope = { dirty, ctx };
    			}

    			iconbase.$set(iconbase_changes);
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(iconbase.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(iconbase.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			destroy_component(iconbase, detaching);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$a.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$a($$self, $$props, $$invalidate) {
    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("FaRegFileExcel", $$slots, []);

    	$$self.$set = $$new_props => {
    		$$invalidate(0, $$props = assign(assign({}, $$props), exclude_internal_props($$new_props)));
    	};

    	$$self.$capture_state = () => ({ IconBase });

    	$$self.$inject_state = $$new_props => {
    		$$invalidate(0, $$props = assign(assign({}, $$props), $$new_props));
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	$$props = exclude_internal_props($$props);
    	return [$$props];
    }

    class FaRegFileExcel extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance$a, create_fragment$a, safe_not_equal, {});

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "FaRegFileExcel",
    			options,
    			id: create_fragment$a.name
    		});
    	}
    }

    /* src\components\datatable\Paginate.svelte generated by Svelte v3.23.0 */

    const { Object: Object_1 } = globals;
    const file$7 = "src\\components\\datatable\\Paginate.svelte";

    function create_fragment$b(ctx) {
    	let div;
    	let button0;
    	let t0;
    	let button0_class_value;
    	let t1;
    	let button1;
    	let t2;
    	let button1_class_value;
    	let mounted;
    	let dispose;

    	const block = {
    		c: function create() {
    			div = element("div");
    			button0 = element("button");
    			t0 = text("Prev");
    			t1 = space();
    			button1 = element("button");
    			t2 = text("Next");
    			this.h();
    		},
    		l: function claim(nodes) {
    			div = claim_element(nodes, "DIV", { class: true });
    			var div_nodes = children(div);
    			button0 = claim_element(div_nodes, "BUTTON", { class: true });
    			var button0_nodes = children(button0);
    			t0 = claim_text(button0_nodes, "Prev");
    			button0_nodes.forEach(detach_dev);
    			t1 = claim_space(div_nodes);
    			button1 = claim_element(div_nodes, "BUTTON", { class: true });
    			var button1_nodes = children(button1);
    			t2 = claim_text(button1_nodes, "Next");
    			button1_nodes.forEach(detach_dev);
    			div_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(button0, "class", button0_class_value = "" + (/*prevClass*/ ctx[3] + "\r\n    " + (firstPageSelected(/*selected*/ ctx[0])
    			? /*disabledClass*/ ctx[4]
    			: "")));

    			add_location(button0, file$7, 148, 2, 3953);

    			attr_dev(button1, "class", button1_class_value = "" + (/*nextClass*/ ctx[5] + "\r\n    " + (lastPageSelected(/*selected*/ ctx[0], /*pageCount*/ ctx[1])
    			? /*disabledClass*/ ctx[4]
    			: "")));

    			add_location(button1, file$7, 155, 2, 4100);
    			attr_dev(div, "class", /*containerClass*/ ctx[2]);
    			add_location(div, file$7, 147, 0, 3919);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div, anchor);
    			append_dev(div, button0);
    			append_dev(button0, t0);
    			append_dev(div, t1);
    			append_dev(div, button1);
    			append_dev(button1, t2);

    			if (!mounted) {
    				dispose = [
    					listen_dev(button0, "click", /*prevPage*/ ctx[6], false, false, false),
    					listen_dev(button1, "click", /*nextPage*/ ctx[7], false, false, false)
    				];

    				mounted = true;
    			}
    		},
    		p: function update(ctx, [dirty]) {
    			if (dirty & /*prevClass, selected, disabledClass*/ 25 && button0_class_value !== (button0_class_value = "" + (/*prevClass*/ ctx[3] + "\r\n    " + (firstPageSelected(/*selected*/ ctx[0])
    			? /*disabledClass*/ ctx[4]
    			: "")))) {
    				attr_dev(button0, "class", button0_class_value);
    			}

    			if (dirty & /*nextClass, selected, pageCount, disabledClass*/ 51 && button1_class_value !== (button1_class_value = "" + (/*nextClass*/ ctx[5] + "\r\n    " + (lastPageSelected(/*selected*/ ctx[0], /*pageCount*/ ctx[1])
    			? /*disabledClass*/ ctx[4]
    			: "")))) {
    				attr_dev(button1, "class", button1_class_value);
    			}

    			if (dirty & /*containerClass*/ 4) {
    				attr_dev(div, "class", /*containerClass*/ ctx[2]);
    			}
    		},
    		i: noop,
    		o: noop,
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div);
    			mounted = false;
    			run_all(dispose);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$b.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function lastPageSelected(selected, pageCount) {
    	return selected === pageCount - 1 || pageCount === 0;
    }

    function firstPageSelected(selected) {
    	return selected === 0;
    }

    function instance$b($$self, $$props, $$invalidate) {
    	const splitObject = o => Object.keys(o).map(e => o[e]);
    	let { selected = 0 } = $$props;
    	let { pageCount = 0 } = $$props;
    	let { pageRange = 3 } = $$props;
    	let { marginPages = 1 } = $$props;
    	let { containerClass = "" } = $$props;
    	let { prevClass = "" } = $$props;
    	let { disabledClass = "disabled" } = $$props;
    	let { nextClass = "" } = $$props;

    	let { clickHandler = () => {
    		
    	} } = $$props;

    	let { pages } = $$props;

    	function getPages(pageCount, selected) {
    		let items = {};

    		if (pageCount <= pageRange) {
    			for (let index = 0; index < pageCount; index++) {
    				let page = {
    					index,
    					content: index + 1,
    					selected: index === selected
    				};

    				items[index] = page;
    			}
    		} else {
    			let leftPart = pageRange / 2;
    			let rightPart = pageRange - leftPart;

    			if (selected < leftPart) {
    				leftPart = selected;
    				rightPart = pageRange - leftPart;
    			} else if (selected > pageCount - pageRange / 2) {
    				rightPart = pageCount - selected;
    				leftPart = pageRange - rightPart;
    			}

    			// items logic extracted into this function
    			let mapItems = index => {
    				let page = {
    					index,
    					content: index + 1,
    					selected: index === selected
    				};

    				if (index <= marginPages - 1 || index >= pageCount - marginPages) {
    					items[index] = page;
    					return;
    				}

    				let breakView = { content: "...", disabled: true };

    				if (selected - leftPart > marginPages && items[marginPages] !== breakView) {
    					items[marginPages] = breakView;
    				}

    				if (selected + rightPart < pageCount - marginPages - 1 && items[pageCount - marginPages - 1] !== breakView) {
    					items[pageCount - marginPages - 1] = breakView;
    				}

    				let overCount = selected + rightPart - pageCount + 1;

    				if (overCount > 0 && index === selected - leftPart - overCount) {
    					items[index] = page;
    				}

    				if (index >= selected - leftPart && index <= selected + rightPart) {
    					items[index] = page;
    					return;
    				}
    			};

    			// 1st - loop thru low end of margin pages
    			for (let i = 0; i < marginPages; i++) {
    				mapItems(i);
    			}

    			// 2nd - loop thru high end of margin pages
    			for (let i = pageCount - 1; i >= pageCount - marginPages; i--) {
    				mapItems(i);
    			}

    			// 3rd - loop thru selected range
    			let selectedRangeLow = 0;

    			if (selected - pageRange > 0) {
    				selectedRangeLow = selected - pageRange;
    			}

    			let selectedRangeHigh = pageCount;

    			if (selected + pageRange < pageCount) {
    				selectedRangeHigh = selected + pageRange;
    			}

    			for (let i = selectedRangeLow; i < selectedRangeHigh; i++) {
    				mapItems(i);
    			}
    		}

    		return splitObject(items);
    	}

    	function handlePageSelected(e, selectedIndex) {
    		e.preventDefault();
    		if (selected === selectedIndex) return;
    		$$invalidate(0, selected = $$invalidate(0, selected = selectedIndex));
    		clickHandler(selected + 1);
    	}

    	function prevPage(e) {
    		e.preventDefault();
    		if (selected <= 0) return;
    		$$invalidate(0, selected = $$invalidate(0, --selected));
    		clickHandler(selected + 1);
    	}

    	function nextPage(e) {
    		e.preventDefault();
    		if (selected >= pageCount - 1) return;
    		$$invalidate(0, selected = $$invalidate(0, ++selected));
    		clickHandler(selected + 1);
    	}

    	const writable_props = [
    		"selected",
    		"pageCount",
    		"pageRange",
    		"marginPages",
    		"containerClass",
    		"prevClass",
    		"disabledClass",
    		"nextClass",
    		"clickHandler",
    		"pages"
    	];

    	Object_1.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console.warn(`<Paginate> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("Paginate", $$slots, []);

    	$$self.$set = $$props => {
    		if ("selected" in $$props) $$invalidate(0, selected = $$props.selected);
    		if ("pageCount" in $$props) $$invalidate(1, pageCount = $$props.pageCount);
    		if ("pageRange" in $$props) $$invalidate(9, pageRange = $$props.pageRange);
    		if ("marginPages" in $$props) $$invalidate(10, marginPages = $$props.marginPages);
    		if ("containerClass" in $$props) $$invalidate(2, containerClass = $$props.containerClass);
    		if ("prevClass" in $$props) $$invalidate(3, prevClass = $$props.prevClass);
    		if ("disabledClass" in $$props) $$invalidate(4, disabledClass = $$props.disabledClass);
    		if ("nextClass" in $$props) $$invalidate(5, nextClass = $$props.nextClass);
    		if ("clickHandler" in $$props) $$invalidate(11, clickHandler = $$props.clickHandler);
    		if ("pages" in $$props) $$invalidate(8, pages = $$props.pages);
    	};

    	$$self.$capture_state = () => ({
    		splitObject,
    		selected,
    		pageCount,
    		pageRange,
    		marginPages,
    		containerClass,
    		prevClass,
    		disabledClass,
    		nextClass,
    		clickHandler,
    		pages,
    		getPages,
    		handlePageSelected,
    		prevPage,
    		nextPage,
    		lastPageSelected,
    		firstPageSelected
    	});

    	$$self.$inject_state = $$props => {
    		if ("selected" in $$props) $$invalidate(0, selected = $$props.selected);
    		if ("pageCount" in $$props) $$invalidate(1, pageCount = $$props.pageCount);
    		if ("pageRange" in $$props) $$invalidate(9, pageRange = $$props.pageRange);
    		if ("marginPages" in $$props) $$invalidate(10, marginPages = $$props.marginPages);
    		if ("containerClass" in $$props) $$invalidate(2, containerClass = $$props.containerClass);
    		if ("prevClass" in $$props) $$invalidate(3, prevClass = $$props.prevClass);
    		if ("disabledClass" in $$props) $$invalidate(4, disabledClass = $$props.disabledClass);
    		if ("nextClass" in $$props) $$invalidate(5, nextClass = $$props.nextClass);
    		if ("clickHandler" in $$props) $$invalidate(11, clickHandler = $$props.clickHandler);
    		if ("pages" in $$props) $$invalidate(8, pages = $$props.pages);
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	$$self.$$.update = () => {
    		if ($$self.$$.dirty & /*pageCount, selected*/ 3) {
    			 $$invalidate(8, pages = getPages(pageCount, selected));
    		}
    	};

    	return [
    		selected,
    		pageCount,
    		containerClass,
    		prevClass,
    		disabledClass,
    		nextClass,
    		prevPage,
    		nextPage,
    		pages,
    		pageRange,
    		marginPages,
    		clickHandler,
    		handlePageSelected
    	];
    }

    class Paginate extends SvelteComponentDev {
    	constructor(options) {
    		super(options);

    		init(this, options, instance$b, create_fragment$b, safe_not_equal, {
    			selected: 0,
    			pageCount: 1,
    			pageRange: 9,
    			marginPages: 10,
    			containerClass: 2,
    			prevClass: 3,
    			disabledClass: 4,
    			nextClass: 5,
    			clickHandler: 11,
    			pages: 8,
    			handlePageSelected: 12,
    			prevPage: 6,
    			nextPage: 7
    		});

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "Paginate",
    			options,
    			id: create_fragment$b.name
    		});

    		const { ctx } = this.$$;
    		const props = options.props || {};

    		if (/*pages*/ ctx[8] === undefined && !("pages" in props)) {
    			console.warn("<Paginate> was created without expected prop 'pages'");
    		}
    	}

    	get selected() {
    		throw new Error("<Paginate>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set selected(value) {
    		throw new Error("<Paginate>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get pageCount() {
    		throw new Error("<Paginate>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set pageCount(value) {
    		throw new Error("<Paginate>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get pageRange() {
    		throw new Error("<Paginate>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set pageRange(value) {
    		throw new Error("<Paginate>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get marginPages() {
    		throw new Error("<Paginate>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set marginPages(value) {
    		throw new Error("<Paginate>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get containerClass() {
    		throw new Error("<Paginate>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set containerClass(value) {
    		throw new Error("<Paginate>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get prevClass() {
    		throw new Error("<Paginate>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set prevClass(value) {
    		throw new Error("<Paginate>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get disabledClass() {
    		throw new Error("<Paginate>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set disabledClass(value) {
    		throw new Error("<Paginate>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get nextClass() {
    		throw new Error("<Paginate>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set nextClass(value) {
    		throw new Error("<Paginate>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get clickHandler() {
    		throw new Error("<Paginate>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set clickHandler(value) {
    		throw new Error("<Paginate>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get pages() {
    		throw new Error("<Paginate>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set pages(value) {
    		throw new Error("<Paginate>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get handlePageSelected() {
    		return this.$$.ctx[12];
    	}

    	set handlePageSelected(value) {
    		throw new Error("<Paginate>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get prevPage() {
    		return this.$$.ctx[6];
    	}

    	set prevPage(value) {
    		throw new Error("<Paginate>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get nextPage() {
    		return this.$$.ctx[7];
    	}

    	set nextPage(value) {
    		throw new Error("<Paginate>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}
    }

    function debounce(func, wait, immediate){
        var timeout, args, context, timestamp, result;
        if (null == wait) wait = 100;
      
        function later() {
            var last = Date.now() - timestamp;
        
            if (last < wait && last >= 0) {
                timeout = setTimeout(later, wait - last);
            } else {
                timeout = null;
                if (!immediate) {
                result = func.apply(context, args);
                context = args = null;
                }
            }
        }  
        var debounced = function(){
            context = this;
            args = arguments;
            timestamp = Date.now();
            var callNow = immediate && !timeout;
            if (!timeout) timeout = setTimeout(later, wait);
            if (callNow) {
                result = func.apply(context, args);
                context = args = null;
            }
        
            return result;
        };
      
        debounced.clear = function() {
            if (timeout) {
                clearTimeout(timeout);
                timeout = null;
            }
        };
        
        debounced.flush = function() {
            if (timeout) {
                result = func.apply(context, args);
                context = args = null;
                
                clearTimeout(timeout);
                timeout = null;
            }
        };
      
        return debounced;
    }

    function dig(obj, selector) {
        var result = obj;
        const splitter = selector.split('.');

        for (let i = 0; i < splitter.length; i++) {
            if (result == undefined)
                return undefined;
            result = result[splitter[i]];
        }

        return result;
    }

    function collect(obj, field) {
        if (typeof (field) === 'function')
            return field(obj);
        else if (typeof (field) === 'string')
            return dig(obj, field);
        else
            return undefined;
    }

    function extractContent(htmlString) {
        var span = document.createElement('span');
        span.innerHTML = htmlString;
        return span.textContent || span.innerText;
    }
    function exportExcel(columns, rows, title) {
        const mimeType = 'data:application/vnd.ms-excel';
        const html = renderTable(columns, rows).replace(/ /g, '%20');

        const documentPrefix = title != '' ? title.replace(/ /g, '-') : 'Sheet';
        const d = new Date();

        var dummy = document.createElement('a');
        dummy.href = mimeType + ', ' + html;
        dummy.download = documentPrefix
            + '-' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate()
            + '-' + d.getHours() + '-' + d.getMinutes() + '-' + d.getSeconds()
            + '.xls';
        dummy.click();
    }

    function print(columns, rows) {
        let win = window.open("");
        win.document.write(renderTable(columns, rows));
        win.print();
        win.close();
    }

    function renderTable(columns, rows) {
        let table = '<table><thead>';

        table += '<tr>';
        for (let i = 0; i < columns.length; i++) {
            const column = columns[i];
            table += '<th>';
            table += column.label;
            table += '</th>';
        }
        table += '</tr>';

        table += '</thead><tbody>';

        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            table += '<tr>';
            for (let j = 0; j < columns.length; j++) {
                const column = columns[j];
                table += '<td>';
                table += collect(row, column.field);
                table += '</td>';
            }
            table += '</tr>';
        }

        table += '</tbody></table>';
        return table;
    }

    function getPaged(props, pred, paginated) {
      const { selectedPage } = paginated;
      if (!pred || pred({ page: selectedPage })) {
        if (props.page) {
          props.currentPage = props.page;
        }
        paginated = Object.assign(paginated, props);
        processRows(props.rows || paginated.rows, props.searchText, paginated);
        return paginated;
      }
    }

    function paginateRows(rows, paginated) {
      let paginatedRows = rows;
      const { currentPerPage, currentPage, paginate } = paginated;
      if (paginate) {
        paginatedRows = paginatedRows.slice(
          (currentPage - 1) * currentPerPage,
          currentPerPage === -1
            ? paginatedRows.length + 1
            : currentPage * currentPerPage
        );
      }
      paginated.paginatedRows = paginatedRows;
    }

    function processRows(rows, searchText, paginated) {
      let computedRows = rows;
      const {
        currentPerPage,
        columns,
        sortable,
        sortColumn,
        sortType,
        searchInput,
        exactSearch,
      } = paginated;

      if (!searchText) {
        searchText = searchInput;
      }

      if (sortable !== false && sortColumn > -1 && columns) {
        computedRows = computedRows.sort((x, y) => {
          if (!columns[sortColumn]) return 0;

          const cook = (x) => {
            x = collect(x, columns[sortColumn].field);
            if (typeof x === "string") {
              x = x.toLowerCase();
              if (columns[sortColumn].numeric)
                x = x.indexOf(".") >= 0 ? parseFloat(x) : parseInt(x);
            }
            return x;
          };

          x = cook(x);
          y = cook(y);

          return (x < y ? -1 : x > y ? 1 : 0) * (sortType === "desc" ? -1 : 1);
        });
      }

      if (searchText) {
        const searchConfig = { keys: columns.map((c) => c.field) };

        // Enable searching of numbers (non-string)
        // Temporary fix of https://github.com/krisk/Fuse/issues/144
        searchConfig.getFn = function (obj, path) {
          if (Number.isInteger(obj[path])) return JSON.stringify(obj[path]);
          return obj[path];
        };

        if (exactSearch) {
          //return only exact matches
          (searchConfig.threshold = 0), (searchConfig.distance = 0);
        }

        computedRows = new Fuse(computedRows, searchConfig).search(searchText);
      }

      paginated.pageCount = Math.ceil(computedRows.length / currentPerPage);
      paginated.rowCount = computedRows.length;
      paginateRows(computedRows, paginated);
    }

    var local = /*#__PURE__*/Object.freeze({
        __proto__: null,
        getPaged: getPaged
    });

    var obj;
    var NOTHING = typeof Symbol !== "undefined" ? Symbol("immer-nothing") : ( obj = {}, obj["immer-nothing"] = true, obj );
    var DRAFTABLE = typeof Symbol !== "undefined" && Symbol.for ? Symbol.for("immer-draftable") : "__$immer_draftable";
    var DRAFT_STATE = typeof Symbol !== "undefined" && Symbol.for ? Symbol.for("immer-state") : "__$immer_state";
    function isDraft(value) {
      return !!value && !!value[DRAFT_STATE];
    }
    function isDraftable(value) {
      if (!value) { return false; }
      return isPlainObject(value) || !!value[DRAFTABLE] || !!value.constructor[DRAFTABLE];
    }
    function isPlainObject(value) {
      if (!value || typeof value !== "object") { return false; }
      if (Array.isArray(value)) { return true; }
      var proto = Object.getPrototypeOf(value);
      return !proto || proto === Object.prototype;
    }
    var assign$1 = Object.assign || function assign(target, value) {
      for (var key in value) {
        if (has(value, key)) {
          target[key] = value[key];
        }
      }

      return target;
    };
    var ownKeys = typeof Reflect !== "undefined" && Reflect.ownKeys ? Reflect.ownKeys : typeof Object.getOwnPropertySymbols !== "undefined" ? function (obj) { return Object.getOwnPropertyNames(obj).concat(Object.getOwnPropertySymbols(obj)); } : Object.getOwnPropertyNames;
    function shallowCopy(base, invokeGetters) {
      if ( invokeGetters === void 0 ) invokeGetters = false;

      if (Array.isArray(base)) { return base.slice(); }
      var clone = Object.create(Object.getPrototypeOf(base));
      ownKeys(base).forEach(function (key) {
        if (key === DRAFT_STATE) {
          return; // Never copy over draft state.
        }

        var desc = Object.getOwnPropertyDescriptor(base, key);
        var value = desc.value;

        if (desc.get) {
          if (!invokeGetters) {
            throw new Error("Immer drafts cannot have computed properties");
          }

          value = desc.get.call(base);
        }

        if (desc.enumerable) {
          clone[key] = value;
        } else {
          Object.defineProperty(clone, key, {
            value: value,
            writable: true,
            configurable: true
          });
        }
      });
      return clone;
    }
    function each(value, cb) {
      if (Array.isArray(value)) {
        for (var i = 0; i < value.length; i++) { cb(i, value[i], value); }
      } else {
        ownKeys(value).forEach(function (key) { return cb(key, value[key], value); });
      }
    }
    function isEnumerable(base, prop) {
      var desc = Object.getOwnPropertyDescriptor(base, prop);
      return !!desc && desc.enumerable;
    }
    function has(thing, prop) {
      return Object.prototype.hasOwnProperty.call(thing, prop);
    }
    function is(x, y) {
      // From: https://github.com/facebook/fbjs/blob/c69904a511b900266935168223063dd8772dfc40/packages/fbjs/src/core/shallowEqual.js
      if (x === y) {
        return x !== 0 || 1 / x === 1 / y;
      } else {
        return x !== x && y !== y;
      }
    }
    function clone(obj) {
      if (!isDraftable(obj)) { return obj; }
      if (Array.isArray(obj)) { return obj.map(clone); }
      var cloned = Object.create(Object.getPrototypeOf(obj));

      for (var key in obj) { cloned[key] = clone(obj[key]); }

      return cloned;
    }

    /** Each scope represents a `produce` call. */

    var ImmerScope = function ImmerScope(parent) {
      this.drafts = [];
      this.parent = parent; // Whenever the modified draft contains a draft from another scope, we
      // need to prevent auto-freezing so the unowned draft can be finalized.

      this.canAutoFreeze = true; // To avoid prototype lookups:

      this.patches = null;
    };

    ImmerScope.prototype.usePatches = function usePatches (patchListener) {
      if (patchListener) {
        this.patches = [];
        this.inversePatches = [];
        this.patchListener = patchListener;
      }
    };

    ImmerScope.prototype.revoke = function revoke$1 () {
      this.leave();
      this.drafts.forEach(revoke);
      this.drafts = null; // Make draft-related methods throw.
    };

    ImmerScope.prototype.leave = function leave () {
      if (this === ImmerScope.current) {
        ImmerScope.current = this.parent;
      }
    };
    ImmerScope.current = null;

    ImmerScope.enter = function () {
      return this.current = new ImmerScope(this.current);
    };

    function revoke(draft) {
      draft[DRAFT_STATE].revoke();
    }

    // but share them all instead

    var descriptors = {};
    function willFinalize(scope, result, isReplaced) {
      scope.drafts.forEach(function (draft) {
        draft[DRAFT_STATE].finalizing = true;
      });

      if (!isReplaced) {
        if (scope.patches) {
          markChangesRecursively(scope.drafts[0]);
        } // This is faster when we don't care about which attributes changed.


        markChangesSweep(scope.drafts);
      } // When a child draft is returned, look for changes.
      else if (isDraft(result) && result[DRAFT_STATE].scope === scope) {
          markChangesSweep(scope.drafts);
        }
    }
    function createProxy(base, parent) {
      var isArray = Array.isArray(base);
      var draft = clonePotentialDraft(base);
      each(draft, function (prop) {
        proxyProperty(draft, prop, isArray || isEnumerable(base, prop));
      }); // See "proxy.js" for property documentation.

      var scope = parent ? parent.scope : ImmerScope.current;
      var state = {
        scope: scope,
        modified: false,
        finalizing: false,
        // es5 only
        finalized: false,
        assigned: {},
        parent: parent,
        base: base,
        draft: draft,
        copy: null,
        revoke: revoke$1,
        revoked: false // es5 only

      };
      createHiddenProperty(draft, DRAFT_STATE, state);
      scope.drafts.push(draft);
      return draft;
    }

    function revoke$1() {
      this.revoked = true;
    }

    function source(state) {
      return state.copy || state.base;
    } // Access a property without creating an Immer draft.


    function peek(draft, prop) {
      var state = draft[DRAFT_STATE];

      if (state && !state.finalizing) {
        state.finalizing = true;
        var value = draft[prop];
        state.finalizing = false;
        return value;
      }

      return draft[prop];
    }

    function get(state, prop) {
      assertUnrevoked(state);
      var value = peek(source(state), prop);
      if (state.finalizing) { return value; } // Create a draft if the value is unmodified.

      if (value === peek(state.base, prop) && isDraftable(value)) {
        prepareCopy(state);
        return state.copy[prop] = createProxy(value, state);
      }

      return value;
    }

    function set(state, prop, value) {
      assertUnrevoked(state);
      state.assigned[prop] = true;

      if (!state.modified) {
        if (is(value, peek(source(state), prop))) { return; }
        markChanged(state);
        prepareCopy(state);
      }

      state.copy[prop] = value;
    }

    function markChanged(state) {
      if (!state.modified) {
        state.modified = true;
        if (state.parent) { markChanged(state.parent); }
      }
    }

    function prepareCopy(state) {
      if (!state.copy) { state.copy = clonePotentialDraft(state.base); }
    }

    function clonePotentialDraft(base) {
      var state = base && base[DRAFT_STATE];

      if (state) {
        state.finalizing = true;
        var draft = shallowCopy(state.draft, true);
        state.finalizing = false;
        return draft;
      }

      return shallowCopy(base);
    }

    function proxyProperty(draft, prop, enumerable) {
      var desc = descriptors[prop];

      if (desc) {
        desc.enumerable = enumerable;
      } else {
        descriptors[prop] = desc = {
          configurable: true,
          enumerable: enumerable,

          get: function get$1() {
            return get(this[DRAFT_STATE], prop);
          },

          set: function set$1(value) {
            set(this[DRAFT_STATE], prop, value);
          }

        };
      }

      Object.defineProperty(draft, prop, desc);
    }

    function assertUnrevoked(state) {
      if (state.revoked === true) { throw new Error("Cannot use a proxy that has been revoked. Did you pass an object from inside an immer function to an async process? " + JSON.stringify(source(state))); }
    } // This looks expensive, but only proxies are visited, and only objects without known changes are scanned.


    function markChangesSweep(drafts) {
      // The natural order of drafts in the `scope` array is based on when they
      // were accessed. By processing drafts in reverse natural order, we have a
      // better chance of processing leaf nodes first. When a leaf node is known to
      // have changed, we can avoid any traversal of its ancestor nodes.
      for (var i = drafts.length - 1; i >= 0; i--) {
        var state = drafts[i][DRAFT_STATE];

        if (!state.modified) {
          if (Array.isArray(state.base)) {
            if (hasArrayChanges(state)) { markChanged(state); }
          } else if (hasObjectChanges(state)) { markChanged(state); }
        }
      }
    }

    function markChangesRecursively(object) {
      if (!object || typeof object !== "object") { return; }
      var state = object[DRAFT_STATE];
      if (!state) { return; }
      var base = state.base;
      var draft = state.draft;
      var assigned = state.assigned;

      if (!Array.isArray(object)) {
        // Look for added keys.
        Object.keys(draft).forEach(function (key) {
          // The `undefined` check is a fast path for pre-existing keys.
          if (base[key] === undefined && !has(base, key)) {
            assigned[key] = true;
            markChanged(state);
          } else if (!assigned[key]) {
            // Only untouched properties trigger recursion.
            markChangesRecursively(draft[key]);
          }
        }); // Look for removed keys.

        Object.keys(base).forEach(function (key) {
          // The `undefined` check is a fast path for pre-existing keys.
          if (draft[key] === undefined && !has(draft, key)) {
            assigned[key] = false;
            markChanged(state);
          }
        });
      } else if (hasArrayChanges(state)) {
        markChanged(state);
        assigned.length = true;

        if (draft.length < base.length) {
          for (var i = draft.length; i < base.length; i++) { assigned[i] = false; }
        } else {
          for (var i$1 = base.length; i$1 < draft.length; i$1++) { assigned[i$1] = true; }
        }

        for (var i$2 = 0; i$2 < draft.length; i$2++) {
          // Only untouched indices trigger recursion.
          if (assigned[i$2] === undefined) { markChangesRecursively(draft[i$2]); }
        }
      }
    }

    function hasObjectChanges(state) {
      var base = state.base;
      var draft = state.draft; // Search for added keys and changed keys. Start at the back, because
      // non-numeric keys are ordered by time of definition on the object.

      var keys = Object.keys(draft);

      for (var i = keys.length - 1; i >= 0; i--) {
        var key = keys[i];
        var baseValue = base[key]; // The `undefined` check is a fast path for pre-existing keys.

        if (baseValue === undefined && !has(base, key)) {
          return true;
        } // Once a base key is deleted, future changes go undetected, because its
        // descriptor is erased. This branch detects any missed changes.
        else {
            var value = draft[key];
            var state$1 = value && value[DRAFT_STATE];

            if (state$1 ? state$1.base !== baseValue : !is(value, baseValue)) {
              return true;
            }
          }
      } // At this point, no keys were added or changed.
      // Compare key count to determine if keys were deleted.


      return keys.length !== Object.keys(base).length;
    }

    function hasArrayChanges(state) {
      var draft = state.draft;
      if (draft.length !== state.base.length) { return true; } // See #116
      // If we first shorten the length, our array interceptors will be removed.
      // If after that new items are added, result in the same original length,
      // those last items will have no intercepting property.
      // So if there is no own descriptor on the last position, we know that items were removed and added
      // N.B.: splice, unshift, etc only shift values around, but not prop descriptors, so we only have to check
      // the last one

      var descriptor = Object.getOwnPropertyDescriptor(draft, draft.length - 1); // descriptor can be null, but only for newly created sparse arrays, eg. new Array(10)

      if (descriptor && !descriptor.get) { return true; } // For all other cases, we don't have to compare, as they would have been picked up by the index setters

      return false;
    }

    function createHiddenProperty(target, prop, value) {
      Object.defineProperty(target, prop, {
        value: value,
        enumerable: false,
        writable: true
      });
    }

    var legacyProxy = /*#__PURE__*/Object.freeze({
    	willFinalize: willFinalize,
    	createProxy: createProxy
    });

    function willFinalize$1() {}
    function createProxy$1(base, parent) {
      var scope = parent ? parent.scope : ImmerScope.current;
      var state = {
        // Track which produce call this is associated with.
        scope: scope,
        // True for both shallow and deep changes.
        modified: false,
        // Used during finalization.
        finalized: false,
        // Track which properties have been assigned (true) or deleted (false).
        assigned: {},
        // The parent draft state.
        parent: parent,
        // The base state.
        base: base,
        // The base proxy.
        draft: null,
        // Any property proxies.
        drafts: {},
        // The base copy with any updated values.
        copy: null,
        // Called by the `produce` function.
        revoke: null
      };
      var ref = Array.isArray(base) ? // [state] is used for arrays, to make sure the proxy is array-ish and not violate invariants,
      // although state itself is an object
      Proxy.revocable([state], arrayTraps) : Proxy.revocable(state, objectTraps);
      var revoke = ref.revoke;
      var proxy = ref.proxy;
      state.draft = proxy;
      state.revoke = revoke;
      scope.drafts.push(proxy);
      return proxy;
    }
    var objectTraps = {
      get: get$1,

      has: function has(target, prop) {
        return prop in source$1(target);
      },

      ownKeys: function ownKeys(target) {
        return Reflect.ownKeys(source$1(target));
      },

      set: set$1,
      deleteProperty: deleteProperty,
      getOwnPropertyDescriptor: getOwnPropertyDescriptor,

      defineProperty: function defineProperty() {
        throw new Error("Object.defineProperty() cannot be used on an Immer draft"); // prettier-ignore
      },

      getPrototypeOf: function getPrototypeOf(target) {
        return Object.getPrototypeOf(target.base);
      },

      setPrototypeOf: function setPrototypeOf() {
        throw new Error("Object.setPrototypeOf() cannot be used on an Immer draft"); // prettier-ignore
      }

    };
    var arrayTraps = {};
    each(objectTraps, function (key, fn) {
      arrayTraps[key] = function () {
        arguments[0] = arguments[0][0];
        return fn.apply(this, arguments);
      };
    });

    arrayTraps.deleteProperty = function (state, prop) {
      if (isNaN(parseInt(prop))) {
        throw new Error("Immer only supports deleting array indices"); // prettier-ignore
      }

      return objectTraps.deleteProperty.call(this, state[0], prop);
    };

    arrayTraps.set = function (state, prop, value) {
      if (prop !== "length" && isNaN(parseInt(prop))) {
        throw new Error("Immer only supports setting array indices and the 'length' property"); // prettier-ignore
      }

      return objectTraps.set.call(this, state[0], prop, value);
    }; // returns the object we should be reading the current value from, which is base, until some change has been made


    function source$1(state) {
      return state.copy || state.base;
    } // Access a property without creating an Immer draft.


    function peek$1(draft, prop) {
      var state = draft[DRAFT_STATE];
      var desc = Reflect.getOwnPropertyDescriptor(state ? source$1(state) : draft, prop);
      return desc && desc.value;
    }

    function get$1(state, prop) {
      if (prop === DRAFT_STATE) { return state; }
      var drafts = state.drafts; // Check for existing draft in unmodified state.

      if (!state.modified && has(drafts, prop)) {
        return drafts[prop];
      }

      var value = source$1(state)[prop];

      if (state.finalized || !isDraftable(value)) {
        return value;
      } // Check for existing draft in modified state.


      if (state.modified) {
        // Assigned values are never drafted. This catches any drafts we created, too.
        if (value !== peek$1(state.base, prop)) { return value; } // Store drafts on the copy (when one exists).

        drafts = state.copy;
      }

      return drafts[prop] = createProxy$1(value, state);
    }

    function set$1(state, prop, value) {
      if (!state.modified) {
        var baseValue = peek$1(state.base, prop); // Optimize based on value's truthiness. Truthy values are guaranteed to
        // never be undefined, so we can avoid the `in` operator. Lastly, truthy
        // values may be drafts, but falsy values are never drafts.

        var isUnchanged = value ? is(baseValue, value) || value === state.drafts[prop] : is(baseValue, value) && prop in state.base;
        if (isUnchanged) { return true; }
        markChanged$1(state);
      }

      state.assigned[prop] = true;
      state.copy[prop] = value;
      return true;
    }

    function deleteProperty(state, prop) {
      // The `undefined` check is a fast path for pre-existing keys.
      if (peek$1(state.base, prop) !== undefined || prop in state.base) {
        state.assigned[prop] = false;
        markChanged$1(state);
      } else if (state.assigned[prop]) {
        // if an originally not assigned property was deleted
        delete state.assigned[prop];
      }

      if (state.copy) { delete state.copy[prop]; }
      return true;
    } // Note: We never coerce `desc.value` into an Immer draft, because we can't make
    // the same guarantee in ES5 mode.


    function getOwnPropertyDescriptor(state, prop) {
      var owner = source$1(state);
      var desc = Reflect.getOwnPropertyDescriptor(owner, prop);

      if (desc) {
        desc.writable = true;
        desc.configurable = !Array.isArray(owner) || prop !== "length";
      }

      return desc;
    }

    function markChanged$1(state) {
      if (!state.modified) {
        state.modified = true;
        state.copy = assign$1(shallowCopy(state.base), state.drafts);
        state.drafts = null;
        if (state.parent) { markChanged$1(state.parent); }
      }
    }

    var modernProxy = /*#__PURE__*/Object.freeze({
    	willFinalize: willFinalize$1,
    	createProxy: createProxy$1
    });

    function generatePatches(state, basePath, patches, inversePatches) {
      Array.isArray(state.base) ? generateArrayPatches(state, basePath, patches, inversePatches) : generateObjectPatches(state, basePath, patches, inversePatches);
    }

    function generateArrayPatches(state, basePath, patches, inversePatches) {
      var assign, assign$1;

      var base = state.base;
      var copy = state.copy;
      var assigned = state.assigned; // Reduce complexity by ensuring `base` is never longer.

      if (copy.length < base.length) {
        (assign = [copy, base], base = assign[0], copy = assign[1]);
        (assign$1 = [inversePatches, patches], patches = assign$1[0], inversePatches = assign$1[1]);
      }

      var delta = copy.length - base.length; // Find the first replaced index.

      var start = 0;

      while (base[start] === copy[start] && start < base.length) {
        ++start;
      } // Find the last replaced index. Search from the end to optimize splice patches.


      var end = base.length;

      while (end > start && base[end - 1] === copy[end + delta - 1]) {
        --end;
      } // Process replaced indices.


      for (var i = start; i < end; ++i) {
        if (assigned[i] && copy[i] !== base[i]) {
          var path = basePath.concat([i]);
          patches.push({
            op: "replace",
            path: path,
            value: copy[i]
          });
          inversePatches.push({
            op: "replace",
            path: path,
            value: base[i]
          });
        }
      }

      var replaceCount = patches.length; // Process added indices.

      for (var i$1 = end + delta - 1; i$1 >= end; --i$1) {
        var path$1 = basePath.concat([i$1]);
        patches[replaceCount + i$1 - end] = {
          op: "add",
          path: path$1,
          value: copy[i$1]
        };
        inversePatches.push({
          op: "remove",
          path: path$1
        });
      }
    }

    function generateObjectPatches(state, basePath, patches, inversePatches) {
      var base = state.base;
      var copy = state.copy;
      each(state.assigned, function (key, assignedValue) {
        var origValue = base[key];
        var value = copy[key];
        var op = !assignedValue ? "remove" : key in base ? "replace" : "add";
        if (origValue === value && op === "replace") { return; }
        var path = basePath.concat(key);
        patches.push(op === "remove" ? {
          op: op,
          path: path
        } : {
          op: op,
          path: path,
          value: value
        });
        inversePatches.push(op === "add" ? {
          op: "remove",
          path: path
        } : op === "remove" ? {
          op: "add",
          path: path,
          value: origValue
        } : {
          op: "replace",
          path: path,
          value: origValue
        });
      });
    }

    var applyPatches = function (draft, patches) {
      for (var i$1 = 0, list = patches; i$1 < list.length; i$1 += 1) {
        var patch = list[i$1];

        var path = patch.path;
        var op = patch.op;
        var value = clone(patch.value); // used to clone patch to ensure original patch is not modified, see #411

        if (!path.length) { throw new Error("Illegal state"); }
        var base = draft;

        for (var i = 0; i < path.length - 1; i++) {
          base = base[path[i]];
          if (!base || typeof base !== "object") { throw new Error("Cannot apply patch, path doesn't resolve: " + path.join("/")); } // prettier-ignore
        }

        var key = path[path.length - 1];

        switch (op) {
          case "replace":
            // if value is an object, then it's assigned by reference
            // in the following add or remove ops, the value field inside the patch will also be modifyed
            // so we use value from the cloned patch
            base[key] = value;
            break;

          case "add":
            if (Array.isArray(base)) {
              // TODO: support "foo/-" paths for appending to an array
              base.splice(key, 0, value);
            } else {
              base[key] = value;
            }

            break;

          case "remove":
            if (Array.isArray(base)) {
              base.splice(key, 1);
            } else {
              delete base[key];
            }

            break;

          default:
            throw new Error("Unsupported patch operation: " + op);
        }
      }

      return draft;
    };

    function verifyMinified() {}

    var configDefaults = {
      useProxies: typeof Proxy !== "undefined" && typeof Reflect !== "undefined",
      autoFreeze: typeof process !== "undefined" ? undefined !== "production" : verifyMinified.name === "verifyMinified",
      onAssign: null,
      onDelete: null,
      onCopy: null
    };
    var Immer = function Immer(config) {
      assign$1(this, configDefaults, config);
      this.setUseProxies(this.useProxies);
      this.produce = this.produce.bind(this);
    };

    Immer.prototype.produce = function produce (base, recipe, patchListener) {
        var this$1 = this;

      // curried invocation
      if (typeof base === "function" && typeof recipe !== "function") {
        var defaultBase = recipe;
        recipe = base;
        var self = this;
        return function curriedProduce(base) {
            var this$1 = this;
            if ( base === void 0 ) base = defaultBase;
            var args = [], len = arguments.length - 1;
            while ( len-- > 0 ) args[ len ] = arguments[ len + 1 ];

          return self.produce(base, function (draft) { return recipe.call.apply(recipe, [ this$1, draft ].concat( args )); }); // prettier-ignore
        };
      } // prettier-ignore


      {
        if (typeof recipe !== "function") {
          throw new Error("The first or second argument to `produce` must be a function");
        }

        if (patchListener !== undefined && typeof patchListener !== "function") {
          throw new Error("The third argument to `produce` must be a function or undefined");
        }
      }
      var result; // Only plain objects, arrays, and "immerable classes" are drafted.

      if (isDraftable(base)) {
        var scope = ImmerScope.enter();
        var proxy = this.createProxy(base);
        var hasError = true;

        try {
          result = recipe(proxy);
          hasError = false;
        } finally {
          // finally instead of catch + rethrow better preserves original stack
          if (hasError) { scope.revoke(); }else { scope.leave(); }
        }

        if (result instanceof Promise) {
          return result.then(function (result) {
            scope.usePatches(patchListener);
            return this$1.processResult(result, scope);
          }, function (error) {
            scope.revoke();
            throw error;
          });
        }

        scope.usePatches(patchListener);
        return this.processResult(result, scope);
      } else {
        result = recipe(base);
        if (result === undefined) { return base; }
        return result !== NOTHING ? result : undefined;
      }
    };

    Immer.prototype.produceWithPatches = function produceWithPatches (arg1, arg2, arg3) {
        var this$1 = this;

      if (typeof arg1 === "function") {
        return function (state) {
            var args = [], len = arguments.length - 1;
            while ( len-- > 0 ) args[ len ] = arguments[ len + 1 ];

            return this$1.produceWithPatches(state, function (draft) { return arg1.apply(void 0, [ draft ].concat( args )); });
          };
      } // non-curried form


      if (arg3) { throw new Error("A patch listener cannot be passed to produceWithPatches"); }
      var patches, inversePatches;
      var nextState = this.produce(arg1, arg2, function (p, ip) {
        patches = p;
        inversePatches = ip;
      });
      return [nextState, patches, inversePatches];
    };

    Immer.prototype.createDraft = function createDraft (base) {
      if (!isDraftable(base)) {
        throw new Error("First argument to `createDraft` must be a plain object, an array, or an immerable object"); // prettier-ignore
      }

      var scope = ImmerScope.enter();
      var proxy = this.createProxy(base);
      proxy[DRAFT_STATE].isManual = true;
      scope.leave();
      return proxy;
    };

    Immer.prototype.finishDraft = function finishDraft (draft, patchListener) {
      var state = draft && draft[DRAFT_STATE];

      if (!state || !state.isManual) {
        throw new Error("First argument to `finishDraft` must be a draft returned by `createDraft`"); // prettier-ignore
      }

      if (state.finalized) {
        throw new Error("The given draft is already finalized"); // prettier-ignore
      }

      var scope = state.scope;
      scope.usePatches(patchListener);
      return this.processResult(undefined, scope);
    };

    Immer.prototype.setAutoFreeze = function setAutoFreeze (value) {
      this.autoFreeze = value;
    };

    Immer.prototype.setUseProxies = function setUseProxies (value) {
      this.useProxies = value;
      assign$1(this, value ? modernProxy : legacyProxy);
    };

    Immer.prototype.applyPatches = function applyPatches$1 (base, patches) {
      // If a patch replaces the entire state, take that replacement as base
      // before applying patches
      var i;

      for (i = patches.length - 1; i >= 0; i--) {
        var patch = patches[i];

        if (patch.path.length === 0 && patch.op === "replace") {
          base = patch.value;
          break;
        }
      }

      if (isDraft(base)) {
        // N.B: never hits if some patch a replacement, patches are never drafts
        return applyPatches(base, patches);
      } // Otherwise, produce a copy of the base state.


      return this.produce(base, function (draft) { return applyPatches(draft, patches.slice(i + 1)); });
    };
    /** @internal */


    Immer.prototype.processResult = function processResult (result, scope) {
      var baseDraft = scope.drafts[0];
      var isReplaced = result !== undefined && result !== baseDraft;
      this.willFinalize(scope, result, isReplaced);

      if (isReplaced) {
        if (baseDraft[DRAFT_STATE].modified) {
          scope.revoke();
          throw new Error("An immer producer returned a new value *and* modified its draft. Either return a new value *or* modify the draft."); // prettier-ignore
        }

        if (isDraftable(result)) {
          // Finalize the result in case it contains (or is) a subset of the draft.
          result = this.finalize(result, null, scope);
        }

        if (scope.patches) {
          scope.patches.push({
            op: "replace",
            path: [],
            value: result
          });
          scope.inversePatches.push({
            op: "replace",
            path: [],
            value: baseDraft[DRAFT_STATE].base
          });
        }
      } else {
        // Finalize the base draft.
        result = this.finalize(baseDraft, [], scope);
      }

      scope.revoke();

      if (scope.patches) {
        scope.patchListener(scope.patches, scope.inversePatches);
      }

      return result !== NOTHING ? result : undefined;
    };
    /**
     * @internal
     * Finalize a draft, returning either the unmodified base state or a modified
     * copy of the base state.
     */


    Immer.prototype.finalize = function finalize (draft, path, scope) {
        var this$1 = this;

      var state = draft[DRAFT_STATE];

      if (!state) {
        if (Object.isFrozen(draft)) { return draft; }
        return this.finalizeTree(draft, null, scope);
      } // Never finalize drafts owned by another scope.


      if (state.scope !== scope) {
        return draft;
      }

      if (!state.modified) {
        return state.base;
      }

      if (!state.finalized) {
        state.finalized = true;
        this.finalizeTree(state.draft, path, scope);

        if (this.onDelete) {
          // The `assigned` object is unreliable with ES5 drafts.
          if (this.useProxies) {
            var assigned = state.assigned;

            for (var prop in assigned) {
              if (!assigned[prop]) { this.onDelete(state, prop); }
            }
          } else {
            var base = state.base;
              var copy = state.copy;
            each(base, function (prop) {
              if (!has(copy, prop)) { this$1.onDelete(state, prop); }
            });
          }
        }

        if (this.onCopy) {
          this.onCopy(state);
        } // At this point, all descendants of `state.copy` have been finalized,
        // so we can be sure that `scope.canAutoFreeze` is accurate.


        if (this.autoFreeze && scope.canAutoFreeze) {
          Object.freeze(state.copy);
        }

        if (path && scope.patches) {
          generatePatches(state, path, scope.patches, scope.inversePatches);
        }
      }

      return state.copy;
    };
    /**
     * @internal
     * Finalize all drafts in the given state tree.
     */


    Immer.prototype.finalizeTree = function finalizeTree (root, rootPath, scope) {
        var this$1 = this;

      var state = root[DRAFT_STATE];

      if (state) {
        if (!this.useProxies) {
          // Create the final copy, with added keys and without deleted keys.
          state.copy = shallowCopy(state.draft, true);
        }

        root = state.copy;
      }

      var needPatches = !!rootPath && !!scope.patches;

      var finalizeProperty = function (prop, value, parent) {
        if (value === parent) {
          throw Error("Immer forbids circular references");
        } // In the `finalizeTree` method, only the `root` object may be a draft.


        var isDraftProp = !!state && parent === root;

        if (isDraft(value)) {
          var path = isDraftProp && needPatches && !state.assigned[prop] ? rootPath.concat(prop) : null; // Drafts owned by `scope` are finalized here.

          value = this$1.finalize(value, path, scope); // Drafts from another scope must prevent auto-freezing.

          if (isDraft(value)) {
            scope.canAutoFreeze = false;
          } // Preserve non-enumerable properties.


          if (Array.isArray(parent) || isEnumerable(parent, prop)) {
            parent[prop] = value;
          } else {
            Object.defineProperty(parent, prop, {
              value: value
            });
          } // Unchanged drafts are never passed to the `onAssign` hook.


          if (isDraftProp && value === state.base[prop]) { return; }
        } // Unchanged draft properties are ignored.
        else if (isDraftProp && is(value, state.base[prop])) {
            return;
          } // Search new objects for unfinalized drafts. Frozen objects should never contain drafts.
          else if (isDraftable(value) && !Object.isFrozen(value)) {
              each(value, finalizeProperty);
            }

        if (isDraftProp && this$1.onAssign) {
          this$1.onAssign(state, prop, value);
        }
      };

      each(root, finalizeProperty);
      return root;
    };

    var immer = new Immer();
    /**
     * The `produce` function takes a value and a "recipe function" (whose
     * return value often depends on the base state). The recipe function is
     * free to mutate its first argument however it wants. All mutations are
     * only ever applied to a __copy__ of the base state.
     *
     * Pass only a function to create a "curried producer" which relieves you
     * from passing the recipe function every time.
     *
     * Only plain objects and arrays are made mutable. All other objects are
     * considered uncopyable.
     *
     * Note: This function is __bound__ to its `Immer` instance.
     *
     * @param {any} base - the initial state
     * @param {Function} producer - function that receives a proxy of the base state as first argument and which can be freely modified
     * @param {Function} patchListener - optional function that will be called with all the patches produced here
     * @returns {any} a new state, or the initial state if nothing was modified
     */

    var produce = immer.produce;
    /**
     * Like `produce`, but `produceWithPatches` always returns a tuple
     * [nextState, patches, inversePatches] (instead of just the next state)
     */

    var produceWithPatches = immer.produceWithPatches.bind(immer);
    /**
     * Pass true to automatically freeze all copies created by Immer.
     *
     * By default, auto-freezing is disabled in production.
     */

    var setAutoFreeze = immer.setAutoFreeze.bind(immer);
    /**
     * Pass true to use the ES2015 `Proxy` class when creating drafts, which is
     * always faster than using ES5 proxies.
     *
     * By default, feature detection is used, so calling this is rarely necessary.
     */

    var setUseProxies = immer.setUseProxies.bind(immer);
    /**
     * Apply an array of Immer patches to the first argument.
     *
     * This function is a producer, which means copy-on-write is in effect.
     */

    var applyPatches$1 = immer.applyPatches.bind(immer);
    /**
     * Create an Immer draft from the given base state, which may be a draft itself.
     * The draft can be modified until you finalize it with the `finishDraft` function.
     */

    var createDraft = immer.createDraft.bind(immer);
    /**
     * Finalize an Immer draft from a `createDraft` call, returning the base state
     * (if no changes were made) or a modified copy. The draft must *not* be
     * mutated afterwards.
     *
     * Pass a function as the 2nd argument to generate Immer patches based on the
     * changes that were made.
     */

    var finishDraft = immer.finishDraft.bind(immer);

    function immerStore(value) {
    	const { set, update, subscribe } = writable(value);
    	
    	return {
    		set,
    		update: fn => update(n => produce(n, fn)),
    		subscribe
    	};
    }

    // Svelte store backed by window.localStorage

    // wraps a regular writable store
    function writable$1(key, initialValue) {
        if (typeof window == 'undefined') {
            return null;
        }

        // create an underlying store
        const store = writable(initialValue);
        const { subscribe, set } = store;
        // get the last value from localStorage
        const json = localStorage.getItem(key);

        // use the value from localStorage if it exists
        if (json) {
            set(JSON.parse(json));
        }

        // return an object with the same interface as svelte's writable()
        return {
            // capture set and write to localStorage
            set(value) {
                localStorage.setItem(key, JSON.stringify(value));
                set(value);
            },
            // capture updates and write to localStore
            update(cb) {
                const value = cb(get_store_value(store));
                this.set(value);
            },
            // punt subscriptions to underlying store
            subscribe
        }
    }

    /*
    LICENSE:

    Copyright 2020 Joshua Nussbaum

    Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
    */

    /* src\components\datatable\DataTable.svelte generated by Svelte v3.23.0 */

    const { Object: Object_1$1, console: console_1 } = globals;
    const file$8 = "src\\components\\datatable\\DataTable.svelte";

    function get_each_context_1(ctx, list, i) {
    	const child_ctx = ctx.slice();
    	child_ctx[63] = list[i];
    	child_ctx[65] = i;
    	return child_ctx;
    }

    function get_each_context(ctx, list, i) {
    	const child_ctx = ctx.slice();
    	child_ctx[60] = list[i];
    	child_ctx[62] = i;
    	return child_ctx;
    }

    function get_each_context_2(ctx, list, i) {
    	const child_ctx = ctx.slice();
    	child_ctx[63] = list[i];
    	child_ctx[65] = i;
    	return child_ctx;
    }

    function get_each_context_3(ctx, list, i) {
    	const child_ctx = ctx.slice();
    	child_ctx[67] = list[i];
    	child_ctx[65] = i;
    	return child_ctx;
    }

    // (253:12) {#each perPageOptions as option, x}
    function create_each_block_3(ctx) {
    	let option;
    	let t_value = (/*option*/ ctx[67] === -1 ? "All" : /*option*/ ctx[67]) + "";
    	let t;
    	let option_value_value;

    	const block = {
    		c: function create() {
    			option = element("option");
    			t = text(t_value);
    			this.h();
    		},
    		l: function claim(nodes) {
    			option = claim_element(nodes, "OPTION", { value: true });
    			var option_nodes = children(option);
    			t = claim_text(option_nodes, t_value);
    			option_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			option.__value = option_value_value = /*option*/ ctx[67];
    			option.value = option.__value;
    			add_location(option, file$8, 253, 14, 7043);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, option, anchor);
    			append_dev(option, t);
    		},
    		p: function update(ctx, dirty) {
    			if (dirty[0] & /*perPageOptions*/ 64 && t_value !== (t_value = (/*option*/ ctx[67] === -1 ? "All" : /*option*/ ctx[67]) + "")) set_data_dev(t, t_value);

    			if (dirty[0] & /*perPageOptions*/ 64 && option_value_value !== (option_value_value = /*option*/ ctx[67])) {
    				prop_dev(option, "__value", option_value_value);
    			}

    			option.value = option.__value;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(option);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_each_block_3.name,
    		type: "each",
    		source: "(253:12) {#each perPageOptions as option, x}",
    		ctx
    	});

    	return block;
    }

    // (278:6) {#if printable}
    function create_if_block_5(ctx) {
    	let div1;
    	let a;
    	let div0;
    	let current;
    	let mounted;
    	let dispose;
    	const faprint = new FaPrint({ $$inline: true });

    	const block = {
    		c: function create() {
    			div1 = element("div");
    			a = element("a");
    			div0 = element("div");
    			create_component(faprint.$$.fragment);
    			this.h();
    		},
    		l: function claim(nodes) {
    			div1 = claim_element(nodes, "DIV", { class: true });
    			var div1_nodes = children(div1);
    			a = claim_element(div1_nodes, "A", { href: true });
    			var a_nodes = children(a);
    			div0 = claim_element(a_nodes, "DIV", { class: true });
    			var div0_nodes = children(div0);
    			claim_component(faprint.$$.fragment, div0_nodes);
    			div0_nodes.forEach(detach_dev);
    			a_nodes.forEach(detach_dev);
    			div1_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(div0, "class", "h-6 w-6 mx-auto my-2 text-gray-800");
    			add_location(div0, file$8, 280, 12, 8275);
    			attr_dev(a, "href", "#!");
    			add_location(a, file$8, 279, 10, 8208);
    			attr_dev(div1, "class", "mx-2 h-10 w-10 bg-gray-300 hover:bg-gray-400 rounded");
    			add_location(div1, file$8, 278, 8, 8130);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div1, anchor);
    			append_dev(div1, a);
    			append_dev(a, div0);
    			mount_component(faprint, div0, null);
    			current = true;

    			if (!mounted) {
    				dispose = listen_dev(a, "click", /*click_handler*/ ctx[53], false, false, false);
    				mounted = true;
    			}
    		},
    		p: noop,
    		i: function intro(local) {
    			if (current) return;
    			transition_in(faprint.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(faprint.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div1);
    			destroy_component(faprint);
    			mounted = false;
    			dispose();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_5.name,
    		type: "if",
    		source: "(278:6) {#if printable}",
    		ctx
    	});

    	return block;
    }

    // (287:6) {#if exportable}
    function create_if_block_4(ctx) {
    	let div1;
    	let a;
    	let div0;
    	let current;
    	let mounted;
    	let dispose;
    	const faregfileexcel = new FaRegFileExcel({ $$inline: true });

    	const block = {
    		c: function create() {
    			div1 = element("div");
    			a = element("a");
    			div0 = element("div");
    			create_component(faregfileexcel.$$.fragment);
    			this.h();
    		},
    		l: function claim(nodes) {
    			div1 = claim_element(nodes, "DIV", { class: true });
    			var div1_nodes = children(div1);
    			a = claim_element(div1_nodes, "A", { href: true });
    			var a_nodes = children(a);
    			div0 = claim_element(a_nodes, "DIV", { class: true });
    			var div0_nodes = children(div0);
    			claim_component(faregfileexcel.$$.fragment, div0_nodes);
    			div0_nodes.forEach(detach_dev);
    			a_nodes.forEach(detach_dev);
    			div1_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(div0, "class", "h-6 w-6 mx-auto my-2 text-gray-800");
    			add_location(div0, file$8, 289, 12, 8602);
    			attr_dev(a, "href", "#!");
    			add_location(a, file$8, 288, 10, 8522);
    			attr_dev(div1, "class", "h-10 w-10 bg-gray-300 hover:bg-gray-400 rounded");
    			add_location(div1, file$8, 287, 8, 8449);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div1, anchor);
    			append_dev(div1, a);
    			append_dev(a, div0);
    			mount_component(faregfileexcel, div0, null);
    			current = true;

    			if (!mounted) {
    				dispose = listen_dev(a, "click", /*click_handler_1*/ ctx[54], false, false, false);
    				mounted = true;
    			}
    		},
    		p: noop,
    		i: function intro(local) {
    			if (current) return;
    			transition_in(faregfileexcel.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(faregfileexcel.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div1);
    			destroy_component(faregfileexcel);
    			mounted = false;
    			dispose();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_4.name,
    		type: "if",
    		source: "(287:6) {#if exportable}",
    		ctx
    	});

    	return block;
    }

    // (307:14) {#each columns as column, x}
    function create_each_block_2(ctx) {
    	let th;
    	let t0_value = /*column*/ ctx[63].label + "";
    	let t0;
    	let t1;
    	let th_class_value;
    	let mounted;
    	let dispose;

    	function click_handler_2(...args) {
    		return /*click_handler_2*/ ctx[55](/*x*/ ctx[65], ...args);
    	}

    	const block = {
    		c: function create() {
    			th = element("th");
    			t0 = text(t0_value);
    			t1 = space();
    			this.h();
    		},
    		l: function claim(nodes) {
    			th = claim_element(nodes, "TH", { class: true, style: true });
    			var th_nodes = children(th);
    			t0 = claim_text(th_nodes, t0_value);
    			t1 = claim_space(th_nodes);
    			th_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(th, "class", th_class_value = "" + ((/*sortable*/ ctx[2] ? "sorting " : "") + "\r\n                  " + (/*sortColumn*/ ctx[3] === /*x*/ ctx[65]
    			? /*sortType*/ ctx[4] === "desc"
    				? "sorting-desc"
    				: "sorting-asc"
    			: "") + "\r\n                  " + (/*column*/ ctx[63].numeric ? "hidden numeric" : "") + " px-5 py-3 border-b-2\r\n                  border-gray-200 bg-gray-100 text-left text-xs font-semibold\r\n                  text-gray-600 uppercase tracking-wider"));

    			set_style(th, "width", /*column*/ ctx[63].width
    			? /*column*/ ctx[63].width
    			: "auto");

    			add_location(th, file$8, 307, 16, 9131);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, th, anchor);
    			append_dev(th, t0);
    			append_dev(th, t1);

    			if (!mounted) {
    				dispose = listen_dev(th, "click", click_handler_2, false, false, false);
    				mounted = true;
    			}
    		},
    		p: function update(new_ctx, dirty) {
    			ctx = new_ctx;
    			if (dirty[0] & /*columns*/ 524288 && t0_value !== (t0_value = /*column*/ ctx[63].label + "")) set_data_dev(t0, t0_value);

    			if (dirty[0] & /*sortable, sortColumn, sortType, columns*/ 524316 && th_class_value !== (th_class_value = "" + ((/*sortable*/ ctx[2] ? "sorting " : "") + "\r\n                  " + (/*sortColumn*/ ctx[3] === /*x*/ ctx[65]
    			? /*sortType*/ ctx[4] === "desc"
    				? "sorting-desc"
    				: "sorting-asc"
    			: "") + "\r\n                  " + (/*column*/ ctx[63].numeric ? "hidden numeric" : "") + " px-5 py-3 border-b-2\r\n                  border-gray-200 bg-gray-100 text-left text-xs font-semibold\r\n                  text-gray-600 uppercase tracking-wider"))) {
    				attr_dev(th, "class", th_class_value);
    			}

    			if (dirty[0] & /*columns*/ 524288) {
    				set_style(th, "width", /*column*/ ctx[63].width
    				? /*column*/ ctx[63].width
    				: "auto");
    			}
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(th);
    			mounted = false;
    			dispose();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_each_block_2.name,
    		type: "each",
    		source: "(307:14) {#each columns as column, x}",
    		ctx
    	});

    	return block;
    }

    // (347:20) {:else}
    function create_else_block_1(ctx) {
    	let p;

    	function select_block_type_2(ctx, dirty) {
    		if (/*column*/ ctx[63].html) return create_if_block_3;
    		return create_else_block_2;
    	}

    	let current_block_type = select_block_type_2(ctx);
    	let if_block = current_block_type(ctx);

    	const block = {
    		c: function create() {
    			p = element("p");
    			if_block.c();
    			this.h();
    		},
    		l: function claim(nodes) {
    			p = claim_element(nodes, "P", { class: true });
    			var p_nodes = children(p);
    			if_block.l(p_nodes);
    			p_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(p, "class", "truncate text-gray-900 whitespace-no-wrap svelte-pu2n73");
    			add_location(p, file$8, 347, 22, 11252);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, p, anchor);
    			if_block.m(p, null);
    		},
    		p: function update(ctx, dirty) {
    			if (current_block_type === (current_block_type = select_block_type_2(ctx)) && if_block) {
    				if_block.p(ctx, dirty);
    			} else {
    				if_block.d(1);
    				if_block = current_block_type(ctx);

    				if (if_block) {
    					if_block.c();
    					if_block.m(p, null);
    				}
    			}
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(p);
    			if_block.d();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_else_block_1.name,
    		type: "else",
    		source: "(347:20) {:else}",
    		ctx
    	});

    	return block;
    }

    // (330:20) {#if columnToCustomize && String(column.field).includes(columnToCustomize)}
    function create_if_block$3(ctx) {
    	let if_block_anchor;
    	let if_block = /*customizedTargetColor*/ ctx[17] && create_if_block_1$1(ctx);

    	const block = {
    		c: function create() {
    			if (if_block) if_block.c();
    			if_block_anchor = empty();
    		},
    		l: function claim(nodes) {
    			if (if_block) if_block.l(nodes);
    			if_block_anchor = empty();
    		},
    		m: function mount(target, anchor) {
    			if (if_block) if_block.m(target, anchor);
    			insert_dev(target, if_block_anchor, anchor);
    		},
    		p: function update(ctx, dirty) {
    			if (/*customizedTargetColor*/ ctx[17]) {
    				if (if_block) {
    					if_block.p(ctx, dirty);
    				} else {
    					if_block = create_if_block_1$1(ctx);
    					if_block.c();
    					if_block.m(if_block_anchor.parentNode, if_block_anchor);
    				}
    			} else if (if_block) {
    				if_block.d(1);
    				if_block = null;
    			}
    		},
    		d: function destroy(detaching) {
    			if (if_block) if_block.d(detaching);
    			if (detaching) detach_dev(if_block_anchor);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block$3.name,
    		type: "if",
    		source: "(330:20) {#if columnToCustomize && String(column.field).includes(columnToCustomize)}",
    		ctx
    	});

    	return block;
    }

    // (351:24) {:else}
    function create_else_block_2(ctx) {
    	let t_value = collect(/*row*/ ctx[60], /*column*/ ctx[63].field) + "";
    	let t;

    	const block = {
    		c: function create() {
    			t = text(t_value);
    		},
    		l: function claim(nodes) {
    			t = claim_text(nodes, t_value);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, t, anchor);
    		},
    		p: function update(ctx, dirty) {
    			if (dirty[0] & /*$paginated, columns*/ 8912896 && t_value !== (t_value = collect(/*row*/ ctx[60], /*column*/ ctx[63].field) + "")) set_data_dev(t, t_value);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(t);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_else_block_2.name,
    		type: "else",
    		source: "(351:24) {:else}",
    		ctx
    	});

    	return block;
    }

    // (349:24) {#if column.html}
    function create_if_block_3(ctx) {
    	let html_tag;
    	let raw_value = collect(/*row*/ ctx[60], /*column*/ ctx[63].field) + "";

    	const block = {
    		c: function create() {
    			this.h();
    		},
    		l: function claim(nodes) {
    			this.h();
    		},
    		h: function hydrate() {
    			html_tag = new HtmlTag(null);
    		},
    		m: function mount(target, anchor) {
    			html_tag.m(raw_value, target, anchor);
    		},
    		p: function update(ctx, dirty) {
    			if (dirty[0] & /*$paginated, columns*/ 8912896 && raw_value !== (raw_value = collect(/*row*/ ctx[60], /*column*/ ctx[63].field) + "")) html_tag.p(raw_value);
    		},
    		d: function destroy(detaching) {
    			if (detaching) html_tag.d();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_3.name,
    		type: "if",
    		source: "(349:24) {#if column.html}",
    		ctx
    	});

    	return block;
    }

    // (331:22) {#if customizedTargetColor}
    function create_if_block_1$1(ctx) {
    	let span1;
    	let span0;
    	let span0_class_value;
    	let t;
    	let p;
    	let span1_class_value;

    	function select_block_type_1(ctx, dirty) {
    		if (/*column*/ ctx[63].html) return create_if_block_2;
    		return create_else_block$1;
    	}

    	let current_block_type = select_block_type_1(ctx);
    	let if_block = current_block_type(ctx);

    	const block = {
    		c: function create() {
    			span1 = element("span");
    			span0 = element("span");
    			t = space();
    			p = element("p");
    			if_block.c();
    			this.h();
    		},
    		l: function claim(nodes) {
    			span1 = claim_element(nodes, "SPAN", { class: true });
    			var span1_nodes = children(span1);
    			span0 = claim_element(span1_nodes, "SPAN", { "aria-hidden": true, class: true });
    			children(span0).forEach(detach_dev);
    			t = claim_space(span1_nodes);
    			p = claim_element(span1_nodes, "P", { class: true });
    			var p_nodes = children(p);
    			if_block.l(p_nodes);
    			p_nodes.forEach(detach_dev);
    			span1_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(span0, "aria-hidden", "");
    			attr_dev(span0, "class", span0_class_value = "absolute inset-0 bg-" + collect(/*customizedTargetColor*/ ctx[17], extractContent(collect(/*row*/ ctx[60], /*column*/ ctx[63].field))) + "-200\r\n                            opacity-50 rounded-full" + " svelte-pu2n73");
    			add_location(span0, file$8, 335, 26, 10619);
    			attr_dev(p, "class", " truncate relative svelte-pu2n73");
    			add_location(p, file$8, 339, 26, 10892);
    			attr_dev(span1, "class", span1_class_value = "relative inline-block px-3 py-1 font-semibold\r\n                          text-" + collect(/*customizedTargetColor*/ ctx[17], extractContent(collect(/*row*/ ctx[60], /*column*/ ctx[63].field))) + "-900\r\n                          leading-tight" + " svelte-pu2n73");
    			add_location(span1, file$8, 331, 24, 10350);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, span1, anchor);
    			append_dev(span1, span0);
    			append_dev(span1, t);
    			append_dev(span1, p);
    			if_block.m(p, null);
    		},
    		p: function update(ctx, dirty) {
    			if (dirty[0] & /*customizedTargetColor, $paginated, columns*/ 9043968 && span0_class_value !== (span0_class_value = "absolute inset-0 bg-" + collect(/*customizedTargetColor*/ ctx[17], extractContent(collect(/*row*/ ctx[60], /*column*/ ctx[63].field))) + "-200\r\n                            opacity-50 rounded-full" + " svelte-pu2n73")) {
    				attr_dev(span0, "class", span0_class_value);
    			}

    			if (current_block_type === (current_block_type = select_block_type_1(ctx)) && if_block) {
    				if_block.p(ctx, dirty);
    			} else {
    				if_block.d(1);
    				if_block = current_block_type(ctx);

    				if (if_block) {
    					if_block.c();
    					if_block.m(p, null);
    				}
    			}

    			if (dirty[0] & /*customizedTargetColor, $paginated, columns*/ 9043968 && span1_class_value !== (span1_class_value = "relative inline-block px-3 py-1 font-semibold\r\n                          text-" + collect(/*customizedTargetColor*/ ctx[17], extractContent(collect(/*row*/ ctx[60], /*column*/ ctx[63].field))) + "-900\r\n                          leading-tight" + " svelte-pu2n73")) {
    				attr_dev(span1, "class", span1_class_value);
    			}
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(span1);
    			if_block.d();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_1$1.name,
    		type: "if",
    		source: "(331:22) {#if customizedTargetColor}",
    		ctx
    	});

    	return block;
    }

    // (343:28) {:else}
    function create_else_block$1(ctx) {
    	let t_value = collect(/*row*/ ctx[60], /*column*/ ctx[63].field) + "";
    	let t;

    	const block = {
    		c: function create() {
    			t = text(t_value);
    		},
    		l: function claim(nodes) {
    			t = claim_text(nodes, t_value);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, t, anchor);
    		},
    		p: function update(ctx, dirty) {
    			if (dirty[0] & /*$paginated, columns*/ 8912896 && t_value !== (t_value = collect(/*row*/ ctx[60], /*column*/ ctx[63].field) + "")) set_data_dev(t, t_value);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(t);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_else_block$1.name,
    		type: "else",
    		source: "(343:28) {:else}",
    		ctx
    	});

    	return block;
    }

    // (341:28) {#if column.html}
    function create_if_block_2(ctx) {
    	let html_tag;
    	let raw_value = collect(/*row*/ ctx[60], /*column*/ ctx[63].field) + "";

    	const block = {
    		c: function create() {
    			this.h();
    		},
    		l: function claim(nodes) {
    			this.h();
    		},
    		h: function hydrate() {
    			html_tag = new HtmlTag(null);
    		},
    		m: function mount(target, anchor) {
    			html_tag.m(raw_value, target, anchor);
    		},
    		p: function update(ctx, dirty) {
    			if (dirty[0] & /*$paginated, columns*/ 8912896 && raw_value !== (raw_value = collect(/*row*/ ctx[60], /*column*/ ctx[63].field) + "")) html_tag.p(raw_value);
    		},
    		d: function destroy(detaching) {
    			if (detaching) html_tag.d();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_2.name,
    		type: "if",
    		source: "(341:28) {#if column.html}",
    		ctx
    	});

    	return block;
    }

    // (326:16) {#each columns as column, x}
    function create_each_block_1(ctx) {
    	let td;
    	let show_if;
    	let td_class_value;

    	function select_block_type(ctx, dirty) {
    		if (show_if == null || dirty[0] & /*columnToCustomize, columns*/ 589824) show_if = !!(/*columnToCustomize*/ ctx[16] && String(/*column*/ ctx[63].field).includes(/*columnToCustomize*/ ctx[16]));
    		if (show_if) return create_if_block$3;
    		return create_else_block_1;
    	}

    	let current_block_type = select_block_type(ctx, [-1]);
    	let if_block = current_block_type(ctx);

    	const block = {
    		c: function create() {
    			td = element("td");
    			if_block.c();
    			this.h();
    		},
    		l: function claim(nodes) {
    			td = claim_element(nodes, "TD", { class: true });
    			var td_nodes = children(td);
    			if_block.l(td_nodes);
    			td_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(td, "class", td_class_value = "pl-5 border-b " + (/*column*/ ctx[63].numeric ? "hidden numeric" : "") + "\r\n                    border-gray-200 bg-white text-sm");
    			add_location(td, file$8, 326, 18, 10034);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, td, anchor);
    			if_block.m(td, null);
    		},
    		p: function update(ctx, dirty) {
    			if (current_block_type === (current_block_type = select_block_type(ctx, dirty)) && if_block) {
    				if_block.p(ctx, dirty);
    			} else {
    				if_block.d(1);
    				if_block = current_block_type(ctx);

    				if (if_block) {
    					if_block.c();
    					if_block.m(td, null);
    				}
    			}

    			if (dirty[0] & /*columns*/ 524288 && td_class_value !== (td_class_value = "pl-5 border-b " + (/*column*/ ctx[63].numeric ? "hidden numeric" : "") + "\r\n                    border-gray-200 bg-white text-sm")) {
    				attr_dev(td, "class", td_class_value);
    			}
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(td);
    			if_block.d();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_each_block_1.name,
    		type: "each",
    		source: "(326:16) {#each columns as column, x}",
    		ctx
    	});

    	return block;
    }

    // (322:12) {#each $paginated.paginatedRows as row, y}
    function create_each_block(ctx) {
    	let tr;
    	let t;
    	let tr_class_value;
    	let mounted;
    	let dispose;
    	let each_value_1 = /*columns*/ ctx[19];
    	validate_each_argument(each_value_1);
    	let each_blocks = [];

    	for (let i = 0; i < each_value_1.length; i += 1) {
    		each_blocks[i] = create_each_block_1(get_each_context_1(ctx, each_value_1, i));
    	}

    	function click_handler_3(...args) {
    		return /*click_handler_3*/ ctx[56](/*row*/ ctx[60], ...args);
    	}

    	const block = {
    		c: function create() {
    			tr = element("tr");

    			for (let i = 0; i < each_blocks.length; i += 1) {
    				each_blocks[i].c();
    			}

    			t = space();
    			this.h();
    		},
    		l: function claim(nodes) {
    			tr = claim_element(nodes, "TR", { class: true });
    			var tr_nodes = children(tr);

    			for (let i = 0; i < each_blocks.length; i += 1) {
    				each_blocks[i].l(tr_nodes);
    			}

    			t = claim_space(tr_nodes);
    			tr_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(tr, "class", tr_class_value = /*clickable*/ ctx[13] ? "clickable" : "");
    			add_location(tr, file$8, 322, 14, 9838);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, tr, anchor);

    			for (let i = 0; i < each_blocks.length; i += 1) {
    				each_blocks[i].m(tr, null);
    			}

    			append_dev(tr, t);

    			if (!mounted) {
    				dispose = listen_dev(tr, "click", click_handler_3, false, false, false);
    				mounted = true;
    			}
    		},
    		p: function update(new_ctx, dirty) {
    			ctx = new_ctx;

    			if (dirty[0] & /*columns, customizedTargetColor, $paginated, columnToCustomize*/ 9109504) {
    				each_value_1 = /*columns*/ ctx[19];
    				validate_each_argument(each_value_1);
    				let i;

    				for (i = 0; i < each_value_1.length; i += 1) {
    					const child_ctx = get_each_context_1(ctx, each_value_1, i);

    					if (each_blocks[i]) {
    						each_blocks[i].p(child_ctx, dirty);
    					} else {
    						each_blocks[i] = create_each_block_1(child_ctx);
    						each_blocks[i].c();
    						each_blocks[i].m(tr, t);
    					}
    				}

    				for (; i < each_blocks.length; i += 1) {
    					each_blocks[i].d(1);
    				}

    				each_blocks.length = each_value_1.length;
    			}

    			if (dirty[0] & /*clickable*/ 8192 && tr_class_value !== (tr_class_value = /*clickable*/ ctx[13] ? "clickable" : "")) {
    				attr_dev(tr, "class", tr_class_value);
    			}
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(tr);
    			destroy_each(each_blocks, detaching);
    			mounted = false;
    			dispose();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_each_block.name,
    		type: "each",
    		source: "(322:12) {#each $paginated.paginatedRows as row, y}",
    		ctx
    	});

    	return block;
    }

    // (369:12) <Paginate                bind:pageCount                marginPages="2"                pageRange="4"                bind:selected                containerClass="inline-flex mt-2 xs:mt-0"                prevClass="text-sm mr-2 shadow bg-gray-300 hover:bg-gray-400                text-gray-800 font-semibold py-2 px-4 rounded-l"                nextClass="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800                font-semibold py-2 px-4 shadow rounded-r">
    function create_default_slot$4(ctx) {
    	let button0;
    	let t0;
    	let t1;
    	let button1;
    	let t2;

    	const block = {
    		c: function create() {
    			button0 = element("button");
    			t0 = text("Prev");
    			t1 = space();
    			button1 = element("button");
    			t2 = text("Next");
    			this.h();
    		},
    		l: function claim(nodes) {
    			button0 = claim_element(nodes, "BUTTON", {});
    			var button0_nodes = children(button0);
    			t0 = claim_text(button0_nodes, "Prev");
    			button0_nodes.forEach(detach_dev);
    			t1 = claim_space(nodes);
    			button1 = claim_element(nodes, "BUTTON", {});
    			var button1_nodes = children(button1);
    			t2 = claim_text(button1_nodes, "Next");
    			button1_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			add_location(button0, file$8, 378, 14, 12613);
    			add_location(button1, file$8, 379, 14, 12650);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, button0, anchor);
    			append_dev(button0, t0);
    			insert_dev(target, t1, anchor);
    			insert_dev(target, button1, anchor);
    			append_dev(button1, t2);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(button0);
    			if (detaching) detach_dev(t1);
    			if (detaching) detach_dev(button1);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot$4.name,
    		type: "slot",
    		source: "(369:12) <Paginate                bind:pageCount                marginPages=\\\"2\\\"                pageRange=\\\"4\\\"                bind:selected                containerClass=\\\"inline-flex mt-2 xs:mt-0\\\"                prevClass=\\\"text-sm mr-2 shadow bg-gray-300 hover:bg-gray-400                text-gray-800 font-semibold py-2 px-4 rounded-l\\\"                nextClass=\\\"text-sm bg-gray-300 hover:bg-gray-400 text-gray-800                font-semibold py-2 px-4 shadow rounded-r\\\">",
    		ctx
    	});

    	return block;
    }

    function create_fragment$c(ctx) {
    	let div11;
    	let div10;
    	let div0;
    	let h2;
    	let t0;
    	let t1;
    	let div5;
    	let div2;
    	let div1;
    	let select;
    	let t2;
    	let div3;
    	let span0;
    	let svg;
    	let path;
    	let t3;
    	let input;
    	let t4;
    	let t5;
    	let t6;
    	let div4;
    	let t7;
    	let div9;
    	let div8;
    	let table;
    	let thead;
    	let tr;
    	let t8;
    	let tbody;
    	let t9;
    	let div7;
    	let span1;
    	let t10;

    	let t11_value = ((/*currentPage*/ ctx[7] - 1) * /*currentPerPage*/ ctx[5]
    	? (/*currentPage*/ ctx[7] - 1) * /*currentPerPage*/ ctx[5]
    	: 1) + "";

    	let t11;
    	let t12;
    	let t13_value = Math.min(/*rowCount*/ ctx[8], /*currentPerPage*/ ctx[5] * /*currentPage*/ ctx[7]) + "";
    	let t13;
    	let t14;
    	let t15;
    	let t16;
    	let t17;
    	let div6;
    	let updating_pageCount;
    	let updating_selected;
    	let current;
    	let mounted;
    	let dispose;
    	let each_value_3 = /*perPageOptions*/ ctx[6];
    	validate_each_argument(each_value_3);
    	let each_blocks_2 = [];

    	for (let i = 0; i < each_value_3.length; i += 1) {
    		each_blocks_2[i] = create_each_block_3(get_each_context_3(ctx, each_value_3, i));
    	}

    	let if_block0 = /*printable*/ ctx[14] && create_if_block_5(ctx);
    	let if_block1 = /*exportable*/ ctx[15] && create_if_block_4(ctx);
    	const default_slot_template = /*$$slots*/ ctx[49].default;
    	const default_slot = create_slot(default_slot_template, ctx, /*$$scope*/ ctx[59], null);
    	let each_value_2 = /*columns*/ ctx[19];
    	validate_each_argument(each_value_2);
    	let each_blocks_1 = [];

    	for (let i = 0; i < each_value_2.length; i += 1) {
    		each_blocks_1[i] = create_each_block_2(get_each_context_2(ctx, each_value_2, i));
    	}

    	let each_value = /*$paginated*/ ctx[23].paginatedRows;
    	validate_each_argument(each_value);
    	let each_blocks = [];

    	for (let i = 0; i < each_value.length; i += 1) {
    		each_blocks[i] = create_each_block(get_each_context(ctx, each_value, i));
    	}

    	function paginate_1_pageCount_binding(value) {
    		/*paginate_1_pageCount_binding*/ ctx[57].call(null, value);
    	}

    	function paginate_1_selected_binding(value) {
    		/*paginate_1_selected_binding*/ ctx[58].call(null, value);
    	}

    	let paginate_1_props = {
    		marginPages: "2",
    		pageRange: "4",
    		containerClass: "inline-flex mt-2 xs:mt-0",
    		prevClass: "text-sm mr-2 shadow bg-gray-300 hover:bg-gray-400\r\n              text-gray-800 font-semibold py-2 px-4 rounded-l",
    		nextClass: "text-sm bg-gray-300 hover:bg-gray-400 text-gray-800\r\n              font-semibold py-2 px-4 shadow rounded-r",
    		$$slots: { default: [create_default_slot$4] },
    		$$scope: { ctx }
    	};

    	if (/*pageCount*/ ctx[9] !== void 0) {
    		paginate_1_props.pageCount = /*pageCount*/ ctx[9];
    	}

    	if (/*selected*/ ctx[10] !== void 0) {
    		paginate_1_props.selected = /*selected*/ ctx[10];
    	}

    	const paginate_1 = new Paginate({ props: paginate_1_props, $$inline: true });
    	binding_callbacks.push(() => bind(paginate_1, "pageCount", paginate_1_pageCount_binding));
    	binding_callbacks.push(() => bind(paginate_1, "selected", paginate_1_selected_binding));

    	const block = {
    		c: function create() {
    			div11 = element("div");
    			div10 = element("div");
    			div0 = element("div");
    			h2 = element("h2");
    			t0 = text(/*title*/ ctx[12]);
    			t1 = space();
    			div5 = element("div");
    			div2 = element("div");
    			div1 = element("div");
    			select = element("select");

    			for (let i = 0; i < each_blocks_2.length; i += 1) {
    				each_blocks_2[i].c();
    			}

    			t2 = space();
    			div3 = element("div");
    			span0 = element("span");
    			svg = svg_element("svg");
    			path = svg_element("path");
    			t3 = space();
    			input = element("input");
    			t4 = space();
    			if (if_block0) if_block0.c();
    			t5 = space();
    			if (if_block1) if_block1.c();
    			t6 = space();
    			div4 = element("div");
    			if (default_slot) default_slot.c();
    			t7 = space();
    			div9 = element("div");
    			div8 = element("div");
    			table = element("table");
    			thead = element("thead");
    			tr = element("tr");

    			for (let i = 0; i < each_blocks_1.length; i += 1) {
    				each_blocks_1[i].c();
    			}

    			t8 = space();
    			tbody = element("tbody");

    			for (let i = 0; i < each_blocks.length; i += 1) {
    				each_blocks[i].c();
    			}

    			t9 = space();
    			div7 = element("div");
    			span1 = element("span");
    			t10 = text("Showing ");
    			t11 = text(t11_value);
    			t12 = text("\r\n            to ");
    			t13 = text(t13_value);
    			t14 = text(" of ");
    			t15 = text(/*rowCount*/ ctx[8]);
    			t16 = text("\r\n            entries");
    			t17 = space();
    			div6 = element("div");
    			create_component(paginate_1.$$.fragment);
    			this.h();
    		},
    		l: function claim(nodes) {
    			div11 = claim_element(nodes, "DIV", { class: true });
    			var div11_nodes = children(div11);
    			div10 = claim_element(div11_nodes, "DIV", { class: true });
    			var div10_nodes = children(div10);
    			div0 = claim_element(div10_nodes, "DIV", {});
    			var div0_nodes = children(div0);
    			h2 = claim_element(div0_nodes, "H2", { class: true });
    			var h2_nodes = children(h2);
    			t0 = claim_text(h2_nodes, /*title*/ ctx[12]);
    			h2_nodes.forEach(detach_dev);
    			div0_nodes.forEach(detach_dev);
    			t1 = claim_space(div10_nodes);
    			div5 = claim_element(div10_nodes, "DIV", { class: true });
    			var div5_nodes = children(div5);
    			div2 = claim_element(div5_nodes, "DIV", { class: true });
    			var div2_nodes = children(div2);
    			div1 = claim_element(div2_nodes, "DIV", { class: true });
    			var div1_nodes = children(div1);
    			select = claim_element(div1_nodes, "SELECT", { class: true });
    			var select_nodes = children(select);

    			for (let i = 0; i < each_blocks_2.length; i += 1) {
    				each_blocks_2[i].l(select_nodes);
    			}

    			select_nodes.forEach(detach_dev);
    			div1_nodes.forEach(detach_dev);
    			div2_nodes.forEach(detach_dev);
    			t2 = claim_space(div5_nodes);
    			div3 = claim_element(div5_nodes, "DIV", { class: true });
    			var div3_nodes = children(div3);
    			span0 = claim_element(div3_nodes, "SPAN", { class: true });
    			var span0_nodes = children(span0);
    			svg = claim_element(span0_nodes, "svg", { viewBox: true, class: true }, 1);
    			var svg_nodes = children(svg);
    			path = claim_element(svg_nodes, "path", { d: true }, 1);
    			children(path).forEach(detach_dev);
    			svg_nodes.forEach(detach_dev);
    			span0_nodes.forEach(detach_dev);
    			t3 = claim_space(div3_nodes);

    			input = claim_element(div3_nodes, "INPUT", {
    				placeholder: true,
    				type: true,
    				id: true,
    				class: true
    			});

    			div3_nodes.forEach(detach_dev);
    			t4 = claim_space(div5_nodes);
    			if (if_block0) if_block0.l(div5_nodes);
    			t5 = claim_space(div5_nodes);
    			if (if_block1) if_block1.l(div5_nodes);
    			t6 = claim_space(div5_nodes);
    			div4 = claim_element(div5_nodes, "DIV", { class: true });
    			var div4_nodes = children(div4);
    			if (default_slot) default_slot.l(div4_nodes);
    			div4_nodes.forEach(detach_dev);
    			div5_nodes.forEach(detach_dev);
    			t7 = claim_space(div10_nodes);
    			div9 = claim_element(div10_nodes, "DIV", { class: true });
    			var div9_nodes = children(div9);
    			div8 = claim_element(div9_nodes, "DIV", { class: true });
    			var div8_nodes = children(div8);
    			table = claim_element(div8_nodes, "TABLE", { class: true });
    			var table_nodes = children(table);
    			thead = claim_element(table_nodes, "THEAD", {});
    			var thead_nodes = children(thead);
    			tr = claim_element(thead_nodes, "TR", {});
    			var tr_nodes = children(tr);

    			for (let i = 0; i < each_blocks_1.length; i += 1) {
    				each_blocks_1[i].l(tr_nodes);
    			}

    			tr_nodes.forEach(detach_dev);
    			thead_nodes.forEach(detach_dev);
    			t8 = claim_space(table_nodes);
    			tbody = claim_element(table_nodes, "TBODY", {});
    			var tbody_nodes = children(tbody);

    			for (let i = 0; i < each_blocks.length; i += 1) {
    				each_blocks[i].l(tbody_nodes);
    			}

    			tbody_nodes.forEach(detach_dev);
    			table_nodes.forEach(detach_dev);
    			t9 = claim_space(div8_nodes);
    			div7 = claim_element(div8_nodes, "DIV", { class: true });
    			var div7_nodes = children(div7);
    			span1 = claim_element(div7_nodes, "SPAN", { class: true });
    			var span1_nodes = children(span1);
    			t10 = claim_text(span1_nodes, "Showing ");
    			t11 = claim_text(span1_nodes, t11_value);
    			t12 = claim_text(span1_nodes, "\r\n            to ");
    			t13 = claim_text(span1_nodes, t13_value);
    			t14 = claim_text(span1_nodes, " of ");
    			t15 = claim_text(span1_nodes, /*rowCount*/ ctx[8]);
    			t16 = claim_text(span1_nodes, "\r\n            entries");
    			span1_nodes.forEach(detach_dev);
    			t17 = claim_space(div7_nodes);
    			div6 = claim_element(div7_nodes, "DIV", { class: true });
    			var div6_nodes = children(div6);
    			claim_component(paginate_1.$$.fragment, div6_nodes);
    			div6_nodes.forEach(detach_dev);
    			div7_nodes.forEach(detach_dev);
    			div8_nodes.forEach(detach_dev);
    			div9_nodes.forEach(detach_dev);
    			div10_nodes.forEach(detach_dev);
    			div11_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(h2, "class", "text-2xl font-semibold leading-tight");
    			add_location(h2, file$8, 242, 6, 6497);
    			add_location(div0, file$8, 241, 4, 6484);
    			attr_dev(select, "class", "h-10 rounded-l border block w-full bg-white border-gray-400\r\n            border-dotted text-gray-700 py-2 px-2 leading-tight\r\n            focus:outline-none focus:bg-white focus:border-gray-500");
    			if (/*currentPerPage*/ ctx[5] === void 0) add_render_callback(() => /*select_change_handler*/ ctx[50].call(select));
    			add_location(select, file$8, 247, 10, 6712);
    			attr_dev(div1, "class", "relative");
    			add_location(div1, file$8, 246, 8, 6678);
    			attr_dev(div2, "class", "flex flex-row mb-1 sm:mb-0");
    			add_location(div2, file$8, 245, 6, 6628);
    			attr_dev(path, "d", "M10 4a6 6 0 100 12 6 6 0 000-12zm-8 6a8 8 0 1114.32 4.906l5.387\r\n              5.387a1 1 0 01-1.414 1.414l-5.387-5.387A8 8 0 012 10z");
    			add_location(path, file$8, 261, 12, 7391);
    			attr_dev(svg, "viewBox", "0 0 24 24");
    			attr_dev(svg, "class", "h-4 w-4 fill-current text-gray-500");
    			add_location(svg, file$8, 260, 10, 7309);
    			attr_dev(span0, "class", "h-full absolute inset-y-0 left-0 flex items-center pl-2");
    			add_location(span0, file$8, 259, 8, 7227);
    			attr_dev(input, "placeholder", "Search");
    			attr_dev(input, "type", "search");
    			attr_dev(input, "id", "search-input");
    			attr_dev(input, "class", "appearance-none rounded-r rounded-l sm:rounded-l-none border\r\n          border-gray-400 border-dashed block pl-8 pr-8 py-2 h-10 w-full\r\n          bg-white text-sm placeholder-gray-400 text-gray-700 focus:bg-white\r\n          focus:placeholder-gray-600 focus:text-gray-700 focus:outline-none");
    			add_location(input, file$8, 266, 8, 7601);
    			attr_dev(div3, "class", "block relative");
    			add_location(div3, file$8, 258, 6, 7189);
    			attr_dev(div4, "class", "flex ml-auto");
    			add_location(div4, file$8, 296, 6, 8759);
    			attr_dev(div5, "class", "my-2 flex sm:flex-row flex-col");
    			add_location(div5, file$8, 244, 4, 6576);
    			add_location(tr, file$8, 305, 12, 9065);
    			add_location(thead, file$8, 304, 10, 9044);
    			add_location(tbody, file$8, 320, 10, 9759);
    			attr_dev(table, "class", "min-w-full leading-normal");
    			add_location(table, file$8, 303, 8, 8991);
    			attr_dev(span1, "class", "text-xs xs:text-sm text-gray-900");
    			add_location(span1, file$8, 362, 10, 11805);
    			attr_dev(div6, "class", "inline-flex mt-2 xs:mt-0");
    			add_location(div6, file$8, 367, 10, 12084);
    			attr_dev(div7, "class", "px-5 py-5 bg-white border-t flex flex-col xs:flex-row\r\n          items-center xs:justify-between ");
    			add_location(div7, file$8, 359, 8, 11671);
    			attr_dev(div8, "class", "inline-block min-w-full shadow-md rounded-lg overflow-hidden");
    			add_location(div8, file$8, 302, 6, 8907);
    			attr_dev(div9, "class", "-mx-4 sm:-mx-8 px-4 sm:px-8 py-4 overflow-x-auto");
    			add_location(div9, file$8, 301, 4, 8837);
    			attr_dev(div10, "class", "py-8");
    			add_location(div10, file$8, 240, 2, 6460);
    			attr_dev(div11, "class", "container mx-auto px-4 sm:px-8");
    			add_location(div11, file$8, 239, 0, 6412);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div11, anchor);
    			append_dev(div11, div10);
    			append_dev(div10, div0);
    			append_dev(div0, h2);
    			append_dev(h2, t0);
    			append_dev(div10, t1);
    			append_dev(div10, div5);
    			append_dev(div5, div2);
    			append_dev(div2, div1);
    			append_dev(div1, select);

    			for (let i = 0; i < each_blocks_2.length; i += 1) {
    				each_blocks_2[i].m(select, null);
    			}

    			select_option(select, /*currentPerPage*/ ctx[5]);
    			append_dev(div5, t2);
    			append_dev(div5, div3);
    			append_dev(div3, span0);
    			append_dev(span0, svg);
    			append_dev(svg, path);
    			append_dev(div3, t3);
    			append_dev(div3, input);
    			/*input_binding*/ ctx[51](input);
    			set_input_value(input, /*searchInput*/ ctx[1]);
    			append_dev(div5, t4);
    			if (if_block0) if_block0.m(div5, null);
    			append_dev(div5, t5);
    			if (if_block1) if_block1.m(div5, null);
    			append_dev(div5, t6);
    			append_dev(div5, div4);

    			if (default_slot) {
    				default_slot.m(div4, null);
    			}

    			append_dev(div10, t7);
    			append_dev(div10, div9);
    			append_dev(div9, div8);
    			append_dev(div8, table);
    			append_dev(table, thead);
    			append_dev(thead, tr);

    			for (let i = 0; i < each_blocks_1.length; i += 1) {
    				each_blocks_1[i].m(tr, null);
    			}

    			append_dev(table, t8);
    			append_dev(table, tbody);

    			for (let i = 0; i < each_blocks.length; i += 1) {
    				each_blocks[i].m(tbody, null);
    			}

    			append_dev(div8, t9);
    			append_dev(div8, div7);
    			append_dev(div7, span1);
    			append_dev(span1, t10);
    			append_dev(span1, t11);
    			append_dev(span1, t12);
    			append_dev(span1, t13);
    			append_dev(span1, t14);
    			append_dev(span1, t15);
    			append_dev(span1, t16);
    			append_dev(div7, t17);
    			append_dev(div7, div6);
    			mount_component(paginate_1, div6, null);
    			current = true;

    			if (!mounted) {
    				dispose = [
    					listen_dev(window, "keydown", /*handleKeydown*/ ctx[20], false, false, false),
    					listen_dev(select, "change", /*select_change_handler*/ ctx[50]),
    					listen_dev(input, "input", /*input_input_handler*/ ctx[52])
    				];

    				mounted = true;
    			}
    		},
    		p: function update(ctx, dirty) {
    			if (!current || dirty[0] & /*title*/ 4096) set_data_dev(t0, /*title*/ ctx[12]);

    			if (dirty[0] & /*perPageOptions*/ 64) {
    				each_value_3 = /*perPageOptions*/ ctx[6];
    				validate_each_argument(each_value_3);
    				let i;

    				for (i = 0; i < each_value_3.length; i += 1) {
    					const child_ctx = get_each_context_3(ctx, each_value_3, i);

    					if (each_blocks_2[i]) {
    						each_blocks_2[i].p(child_ctx, dirty);
    					} else {
    						each_blocks_2[i] = create_each_block_3(child_ctx);
    						each_blocks_2[i].c();
    						each_blocks_2[i].m(select, null);
    					}
    				}

    				for (; i < each_blocks_2.length; i += 1) {
    					each_blocks_2[i].d(1);
    				}

    				each_blocks_2.length = each_value_3.length;
    			}

    			if (dirty[0] & /*currentPerPage, perPageOptions*/ 96) {
    				select_option(select, /*currentPerPage*/ ctx[5]);
    			}

    			if (dirty[0] & /*searchInput*/ 2) {
    				set_input_value(input, /*searchInput*/ ctx[1]);
    			}

    			if (/*printable*/ ctx[14]) {
    				if (if_block0) {
    					if_block0.p(ctx, dirty);

    					if (dirty[0] & /*printable*/ 16384) {
    						transition_in(if_block0, 1);
    					}
    				} else {
    					if_block0 = create_if_block_5(ctx);
    					if_block0.c();
    					transition_in(if_block0, 1);
    					if_block0.m(div5, t5);
    				}
    			} else if (if_block0) {
    				group_outros();

    				transition_out(if_block0, 1, 1, () => {
    					if_block0 = null;
    				});

    				check_outros();
    			}

    			if (/*exportable*/ ctx[15]) {
    				if (if_block1) {
    					if_block1.p(ctx, dirty);

    					if (dirty[0] & /*exportable*/ 32768) {
    						transition_in(if_block1, 1);
    					}
    				} else {
    					if_block1 = create_if_block_4(ctx);
    					if_block1.c();
    					transition_in(if_block1, 1);
    					if_block1.m(div5, t6);
    				}
    			} else if (if_block1) {
    				group_outros();

    				transition_out(if_block1, 1, 1, () => {
    					if_block1 = null;
    				});

    				check_outros();
    			}

    			if (default_slot) {
    				if (default_slot.p && dirty[1] & /*$$scope*/ 268435456) {
    					update_slot(default_slot, default_slot_template, ctx, /*$$scope*/ ctx[59], dirty, null, null);
    				}
    			}

    			if (dirty[0] & /*sortable, sortColumn, sortType, columns, sort*/ 4718620) {
    				each_value_2 = /*columns*/ ctx[19];
    				validate_each_argument(each_value_2);
    				let i;

    				for (i = 0; i < each_value_2.length; i += 1) {
    					const child_ctx = get_each_context_2(ctx, each_value_2, i);

    					if (each_blocks_1[i]) {
    						each_blocks_1[i].p(child_ctx, dirty);
    					} else {
    						each_blocks_1[i] = create_each_block_2(child_ctx);
    						each_blocks_1[i].c();
    						each_blocks_1[i].m(tr, null);
    					}
    				}

    				for (; i < each_blocks_1.length; i += 1) {
    					each_blocks_1[i].d(1);
    				}

    				each_blocks_1.length = each_value_2.length;
    			}

    			if (dirty[0] & /*clickable, click, $paginated, columns, customizedTargetColor, columnToCustomize*/ 11214848) {
    				each_value = /*$paginated*/ ctx[23].paginatedRows;
    				validate_each_argument(each_value);
    				let i;

    				for (i = 0; i < each_value.length; i += 1) {
    					const child_ctx = get_each_context(ctx, each_value, i);

    					if (each_blocks[i]) {
    						each_blocks[i].p(child_ctx, dirty);
    					} else {
    						each_blocks[i] = create_each_block(child_ctx);
    						each_blocks[i].c();
    						each_blocks[i].m(tbody, null);
    					}
    				}

    				for (; i < each_blocks.length; i += 1) {
    					each_blocks[i].d(1);
    				}

    				each_blocks.length = each_value.length;
    			}

    			if ((!current || dirty[0] & /*currentPage, currentPerPage*/ 160) && t11_value !== (t11_value = ((/*currentPage*/ ctx[7] - 1) * /*currentPerPage*/ ctx[5]
    			? (/*currentPage*/ ctx[7] - 1) * /*currentPerPage*/ ctx[5]
    			: 1) + "")) set_data_dev(t11, t11_value);

    			if ((!current || dirty[0] & /*rowCount, currentPerPage, currentPage*/ 416) && t13_value !== (t13_value = Math.min(/*rowCount*/ ctx[8], /*currentPerPage*/ ctx[5] * /*currentPage*/ ctx[7]) + "")) set_data_dev(t13, t13_value);
    			if (!current || dirty[0] & /*rowCount*/ 256) set_data_dev(t15, /*rowCount*/ ctx[8]);
    			const paginate_1_changes = {};

    			if (dirty[1] & /*$$scope*/ 268435456) {
    				paginate_1_changes.$$scope = { dirty, ctx };
    			}

    			if (!updating_pageCount && dirty[0] & /*pageCount*/ 512) {
    				updating_pageCount = true;
    				paginate_1_changes.pageCount = /*pageCount*/ ctx[9];
    				add_flush_callback(() => updating_pageCount = false);
    			}

    			if (!updating_selected && dirty[0] & /*selected*/ 1024) {
    				updating_selected = true;
    				paginate_1_changes.selected = /*selected*/ ctx[10];
    				add_flush_callback(() => updating_selected = false);
    			}

    			paginate_1.$set(paginate_1_changes);
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(if_block0);
    			transition_in(if_block1);
    			transition_in(default_slot, local);
    			transition_in(paginate_1.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(if_block0);
    			transition_out(if_block1);
    			transition_out(default_slot, local);
    			transition_out(paginate_1.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div11);
    			destroy_each(each_blocks_2, detaching);
    			/*input_binding*/ ctx[51](null);
    			if (if_block0) if_block0.d();
    			if (if_block1) if_block1.d();
    			if (default_slot) default_slot.d(detaching);
    			destroy_each(each_blocks_1, detaching);
    			destroy_each(each_blocks, detaching);
    			destroy_component(paginate_1);
    			mounted = false;
    			run_all(dispose);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$c.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function getPagedServer(props, pred, paged, cb) {
    	const { paginate, getList } = paged;

    	if (getList && (!pred || pred(paginate))) {
    		const p = Object.assign({}, paginate, props);

    		getList(p).then(data => {
    			console.log("getPagedServer ", data);
    			cb(data);
    		});
    	}
    }

    function instance$c($$self, $$props, $$invalidate) {
    	let $defaultPerPageStore,
    		$$unsubscribe_defaultPerPageStore = noop,
    		$$subscribe_defaultPerPageStore = () => ($$unsubscribe_defaultPerPageStore(), $$unsubscribe_defaultPerPageStore = subscribe(defaultPerPageStore, $$value => $$invalidate(40, $defaultPerPageStore = $$value)), defaultPerPageStore);

    	let $paginated;
    	$$self.$$.on_destroy.push(() => $$unsubscribe_defaultPerPageStore());
    	let { title = "" } = $$props;
    	let { clickable = true } = $$props;
    	let { printable = true } = $$props;
    	let { exportable = true } = $$props;
    	let { searchable = true } = $$props;
    	let { searching = false } = $$props;
    	let { searchInputRef = null } = $$props;
    	let { searchInput = "" } = $$props;
    	let { columnToCustomize } = $$props;
    	let { customizedTargetColor } = $$props;
    	let { sortable = true } = $$props;
    	let { sortColumn = -1 } = $$props;
    	let { sortType = "desc" } = $$props;
    	let { defaultPerPageStore = writable$1("defaultPerPageStore", 0) } = $$props;
    	validate_store(defaultPerPageStore, "defaultPerPageStore");
    	$$subscribe_defaultPerPageStore();
    	let { currentPerPage = 15 } = $$props;
    	let { perPageOptions = [] } = $$props;
    	let { currentPage = 1 } = $$props;
    	let { rowCount = 0 } = $$props;
    	let { pageCount = 0 } = $$props;
    	let { selected = 0 } = $$props;
    	let { perPage = [15, 20, 30, 40, 50] } = $$props;
    	let { paginate = { size: perPage[0], page: 1 } } = $$props;
    	let { defaultPerPage = $defaultPerPageStore } = $$props;
    	let { exactSearch = false } = $$props;
    	let { columns = [] } = $$props;
    	let { process = "server" } = $$props;
    	let { rows = [] } = $$props;
    	let { paginatedRows = [] } = $$props;
    	let { paged = { paginate } } = $$props;
    	let { getList = null } = $$props;
    	const dispatch = createEventDispatcher();
    	const isServerProcess = process === "server";

    	const paginated = immerStore({
    		paginatedRows,
    		rows,
    		paginate,
    		size: currentPerPage,
    		page: currentPage
    	});

    	validate_store(paginated, "paginated");
    	component_subscribe($$self, paginated, value => $$invalidate(23, $paginated = value));

    	const handleKeydown = e => {
    		if (e.key === "/" && e.altKey) {
    			searchInputRef.focus();
    			$$invalidate(1, searchInput = "");
    		}
    	};

    	function setSortIcon(index) {
    		if (!sortable) return;

    		if (sortColumn === index) {
    			$$invalidate(4, sortType = sortType === "asc" ? "desc" : "asc");
    		} else {
    			$$invalidate(4, sortType = "asc");
    			$$invalidate(3, sortColumn = index);
    		}

    		($$invalidate(4, sortType = "desc"), $$invalidate(3, sortColumn));
    	}

    	function setPerPageOptions() {
    		let options = perPage;

    		// Force numbers
    		options = options.map(v => parseInt(v));

    		// Set current page to first value
    		$$invalidate(5, currentPerPage = options[0]);

    		// Sort options
    		options.sort((a, b) => a - b);

    		// And add "All"
    		options.push(-1);

    		// If defaultPerPage is provided and it's a valid option, set as current per page
    		if (options.indexOf(defaultPerPage) > -1) {
    			$$invalidate(5, currentPerPage = parseInt(defaultPerPage));
    		}

    		console.log("currentPerPage", currentPerPage, options);
    		($$invalidate(5, currentPerPage), $$invalidate(6, perPageOptions = options));
    	}

    	function click(row) {
    		if (!clickable) {
    			return;
    		}

    		if (getSelection().toString()) {
    			// Return if some text is selected instead of firing the row-click event.
    			return;
    		}

    		dispatch("row-click", row);
    	}

    	function sort(index) {
    		if (index > -1) {
    			setSortIcon(index);

    			getPaged$1({
    				colName: columns[index].field,
    				direction: sortType
    			});
    		}
    	}

    	onMount(() => {
    		setPerPageOptions();
    		sort(0); // fix this
    	});

    	function getPagedLocal(props, pred) {
    		const values = getPaged(props, pred, {
    			paginate,
    			selected,
    			currentPage,
    			currentPerPage,
    			sortable,
    			sortColumn,
    			sortType,
    			searchInput,
    			exactSearch,
    			rowCount,
    			pageCount,
    			rows,
    			columns
    		});

    		$$invalidate(25, { paginate, selected, currentPage, currentPerPage, sortable, sortColumn, sortType, searchInput, exactSearch, rowCount, pageCount, rows, paginatedRows } = values, paginate, $$invalidate(10, selected), $$invalidate(7, currentPage), $$invalidate(5, currentPerPage), $$invalidate(2, sortable), $$invalidate(3, sortColumn), $$invalidate(4, sortType), $$invalidate(1, searchInput), $$invalidate(26, exactSearch), $$invalidate(8, rowCount), $$invalidate(9, pageCount), $$invalidate(11, rows), $$invalidate(27, paginatedRows));
    		update(paginatedRows, currentPerPage, selectedPage);
    	}

    	function updateServer(paged) {
    		const { paginate } = paged;
    		$$invalidate(8, rowCount = paginate.total);
    		$$invalidate(9, pageCount = paginate.pages);
    		$$invalidate(7, currentPage = paginate.page);

    		if (paged.getList) {
    			$$invalidate(28, getList = paged.getList);
    		}
    	}

    	function updatePaged(data) {
    		updateServer(data);
    		update(data.rows, data.paginate.size, data.paginate.page);
    	}

    	function getPaged$1(props, pred) {
    		console.log("props", props);

    		if (isServerProcess) {
    			getPagedServer(props, pred, { paginate, getList }, updatePaged);
    		} else {
    			getPagedLocal(props, pred);
    		}
    	}

    	let previous;

    	function update(paginatedRows, size, page) {
    		paginated.update($paginated => {
    			$paginated.paginatedRows = paginatedRows;
    			$paginated.rows = rows;
    			$paginated.size = size;
    			$paginated.page = page;
    		});

    		$$invalidate(37, previous = $paginated);
    	}

    	let prevPaged;
    	let prevSearchInput = "";

    	beforeUpdate(() => {
    		if (searchInput != prevSearchInput) {
    			debounce(
    				() => {
    					if (searchInput != prevSearchInput) {
    						console.log("searchInput changed", searchInput);
    						getPaged$1({ searchText: searchInput });
    						prevSearchInput = searchInput;
    					}
    				},
    				400
    			)();
    		}
    	});

    	const writable_props = [
    		"title",
    		"clickable",
    		"printable",
    		"exportable",
    		"searchable",
    		"searching",
    		"searchInputRef",
    		"searchInput",
    		"columnToCustomize",
    		"customizedTargetColor",
    		"sortable",
    		"sortColumn",
    		"sortType",
    		"defaultPerPageStore",
    		"currentPerPage",
    		"perPageOptions",
    		"currentPage",
    		"rowCount",
    		"pageCount",
    		"selected",
    		"perPage",
    		"paginate",
    		"defaultPerPage",
    		"exactSearch",
    		"columns",
    		"process",
    		"rows",
    		"paginatedRows",
    		"paged",
    		"getList"
    	];

    	Object_1$1.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console_1.warn(`<DataTable> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("DataTable", $$slots, ['default']);

    	function select_change_handler() {
    		currentPerPage = select_value(this);
    		$$invalidate(5, currentPerPage);
    		$$invalidate(6, perPageOptions);
    	}

    	function input_binding($$value) {
    		binding_callbacks[$$value ? "unshift" : "push"](() => {
    			$$invalidate(0, searchInputRef = $$value);
    		});
    	}

    	function input_input_handler() {
    		searchInput = this.value;
    		$$invalidate(1, searchInput);
    	}

    	const click_handler = () => print(columns, rows);
    	const click_handler_1 = () => exportExcel(columns, rows, title);
    	const click_handler_2 = x => sort(x);
    	const click_handler_3 = (row, e) => click({ target: e.target, row });

    	function paginate_1_pageCount_binding(value) {
    		pageCount = value;
    		$$invalidate(9, pageCount);
    	}

    	function paginate_1_selected_binding(value) {
    		selected = value;
    		$$invalidate(10, selected);
    	}

    	$$self.$set = $$props => {
    		if ("title" in $$props) $$invalidate(12, title = $$props.title);
    		if ("clickable" in $$props) $$invalidate(13, clickable = $$props.clickable);
    		if ("printable" in $$props) $$invalidate(14, printable = $$props.printable);
    		if ("exportable" in $$props) $$invalidate(15, exportable = $$props.exportable);
    		if ("searchable" in $$props) $$invalidate(29, searchable = $$props.searchable);
    		if ("searching" in $$props) $$invalidate(30, searching = $$props.searching);
    		if ("searchInputRef" in $$props) $$invalidate(0, searchInputRef = $$props.searchInputRef);
    		if ("searchInput" in $$props) $$invalidate(1, searchInput = $$props.searchInput);
    		if ("columnToCustomize" in $$props) $$invalidate(16, columnToCustomize = $$props.columnToCustomize);
    		if ("customizedTargetColor" in $$props) $$invalidate(17, customizedTargetColor = $$props.customizedTargetColor);
    		if ("sortable" in $$props) $$invalidate(2, sortable = $$props.sortable);
    		if ("sortColumn" in $$props) $$invalidate(3, sortColumn = $$props.sortColumn);
    		if ("sortType" in $$props) $$invalidate(4, sortType = $$props.sortType);
    		if ("defaultPerPageStore" in $$props) $$subscribe_defaultPerPageStore($$invalidate(18, defaultPerPageStore = $$props.defaultPerPageStore));
    		if ("currentPerPage" in $$props) $$invalidate(5, currentPerPage = $$props.currentPerPage);
    		if ("perPageOptions" in $$props) $$invalidate(6, perPageOptions = $$props.perPageOptions);
    		if ("currentPage" in $$props) $$invalidate(7, currentPage = $$props.currentPage);
    		if ("rowCount" in $$props) $$invalidate(8, rowCount = $$props.rowCount);
    		if ("pageCount" in $$props) $$invalidate(9, pageCount = $$props.pageCount);
    		if ("selected" in $$props) $$invalidate(10, selected = $$props.selected);
    		if ("perPage" in $$props) $$invalidate(31, perPage = $$props.perPage);
    		if ("paginate" in $$props) $$invalidate(25, paginate = $$props.paginate);
    		if ("defaultPerPage" in $$props) $$invalidate(32, defaultPerPage = $$props.defaultPerPage);
    		if ("exactSearch" in $$props) $$invalidate(26, exactSearch = $$props.exactSearch);
    		if ("columns" in $$props) $$invalidate(19, columns = $$props.columns);
    		if ("process" in $$props) $$invalidate(33, process = $$props.process);
    		if ("rows" in $$props) $$invalidate(11, rows = $$props.rows);
    		if ("paginatedRows" in $$props) $$invalidate(27, paginatedRows = $$props.paginatedRows);
    		if ("paged" in $$props) $$invalidate(34, paged = $$props.paged);
    		if ("getList" in $$props) $$invalidate(28, getList = $$props.getList);
    		if ("$$scope" in $$props) $$invalidate(59, $$scope = $$props.$$scope);
    	};

    	$$self.$capture_state = () => ({
    		beforeUpdate,
    		createEventDispatcher,
    		onMount,
    		Fuse,
    		FaPrint,
    		FaRegFileExcel,
    		Paginate,
    		debounce,
    		local,
    		collect,
    		exportExcel,
    		print,
    		extractContent,
    		immerStore,
    		writable: writable$1,
    		title,
    		clickable,
    		printable,
    		exportable,
    		searchable,
    		searching,
    		searchInputRef,
    		searchInput,
    		columnToCustomize,
    		customizedTargetColor,
    		sortable,
    		sortColumn,
    		sortType,
    		defaultPerPageStore,
    		currentPerPage,
    		perPageOptions,
    		currentPage,
    		rowCount,
    		pageCount,
    		selected,
    		perPage,
    		paginate,
    		defaultPerPage,
    		exactSearch,
    		columns,
    		process,
    		rows,
    		paginatedRows,
    		paged,
    		getList,
    		dispatch,
    		isServerProcess,
    		paginated,
    		handleKeydown,
    		setSortIcon,
    		setPerPageOptions,
    		click,
    		sort,
    		getPagedLocal,
    		getPagedServer,
    		updateServer,
    		updatePaged,
    		getPaged: getPaged$1,
    		previous,
    		update,
    		prevPaged,
    		prevSearchInput,
    		$defaultPerPageStore,
    		selectedPage,
    		$paginated
    	});

    	$$self.$inject_state = $$props => {
    		if ("title" in $$props) $$invalidate(12, title = $$props.title);
    		if ("clickable" in $$props) $$invalidate(13, clickable = $$props.clickable);
    		if ("printable" in $$props) $$invalidate(14, printable = $$props.printable);
    		if ("exportable" in $$props) $$invalidate(15, exportable = $$props.exportable);
    		if ("searchable" in $$props) $$invalidate(29, searchable = $$props.searchable);
    		if ("searching" in $$props) $$invalidate(30, searching = $$props.searching);
    		if ("searchInputRef" in $$props) $$invalidate(0, searchInputRef = $$props.searchInputRef);
    		if ("searchInput" in $$props) $$invalidate(1, searchInput = $$props.searchInput);
    		if ("columnToCustomize" in $$props) $$invalidate(16, columnToCustomize = $$props.columnToCustomize);
    		if ("customizedTargetColor" in $$props) $$invalidate(17, customizedTargetColor = $$props.customizedTargetColor);
    		if ("sortable" in $$props) $$invalidate(2, sortable = $$props.sortable);
    		if ("sortColumn" in $$props) $$invalidate(3, sortColumn = $$props.sortColumn);
    		if ("sortType" in $$props) $$invalidate(4, sortType = $$props.sortType);
    		if ("defaultPerPageStore" in $$props) $$subscribe_defaultPerPageStore($$invalidate(18, defaultPerPageStore = $$props.defaultPerPageStore));
    		if ("currentPerPage" in $$props) $$invalidate(5, currentPerPage = $$props.currentPerPage);
    		if ("perPageOptions" in $$props) $$invalidate(6, perPageOptions = $$props.perPageOptions);
    		if ("currentPage" in $$props) $$invalidate(7, currentPage = $$props.currentPage);
    		if ("rowCount" in $$props) $$invalidate(8, rowCount = $$props.rowCount);
    		if ("pageCount" in $$props) $$invalidate(9, pageCount = $$props.pageCount);
    		if ("selected" in $$props) $$invalidate(10, selected = $$props.selected);
    		if ("perPage" in $$props) $$invalidate(31, perPage = $$props.perPage);
    		if ("paginate" in $$props) $$invalidate(25, paginate = $$props.paginate);
    		if ("defaultPerPage" in $$props) $$invalidate(32, defaultPerPage = $$props.defaultPerPage);
    		if ("exactSearch" in $$props) $$invalidate(26, exactSearch = $$props.exactSearch);
    		if ("columns" in $$props) $$invalidate(19, columns = $$props.columns);
    		if ("process" in $$props) $$invalidate(33, process = $$props.process);
    		if ("rows" in $$props) $$invalidate(11, rows = $$props.rows);
    		if ("paginatedRows" in $$props) $$invalidate(27, paginatedRows = $$props.paginatedRows);
    		if ("paged" in $$props) $$invalidate(34, paged = $$props.paged);
    		if ("getList" in $$props) $$invalidate(28, getList = $$props.getList);
    		if ("previous" in $$props) $$invalidate(37, previous = $$props.previous);
    		if ("prevPaged" in $$props) $$invalidate(38, prevPaged = $$props.prevPaged);
    		if ("prevSearchInput" in $$props) prevSearchInput = $$props.prevSearchInput;
    		if ("selectedPage" in $$props) $$invalidate(41, selectedPage = $$props.selectedPage);
    	};

    	let selectedPage;

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	$$self.$$.update = () => {
    		if ($$self.$$.dirty[0] & /*selected*/ 1024) {
    			 $$invalidate(41, selectedPage = selected + 1);
    		}

    		if ($$self.$$.dirty[0] & /*rows, currentPerPage, defaultPerPageStore, $paginated*/ 8652832 | $$self.$$.dirty[1] & /*previous, selectedPage*/ 1088) {
    			 {
    				if (previous) {
    					if (!isServerProcess && rows !== previous.rows) {
    						getPaged$1({ rows });
    					}

    					if (currentPerPage !== previous.size) {
    						getPaged$1({ size: currentPerPage });
    						defaultPerPageStore.set(currentPerPage);
    					}

    					if (selectedPage !== previous.page) {
    						getPaged$1({ page: selectedPage }, x => x.page != selectedPage);
    						$$invalidate(25, paginate.page = selectedPage, paginate);
    					}
    				}

    				$$invalidate(37, previous = $paginated);
    			}
    		}

    		if ($$self.$$.dirty[1] & /*paged, prevPaged*/ 136) {
    			 if (paged.rows && paged !== prevPaged) {
    				updatePaged(paged);
    				$$invalidate(38, prevPaged = paged);
    			}
    		}
    	};

    	return [
    		searchInputRef,
    		searchInput,
    		sortable,
    		sortColumn,
    		sortType,
    		currentPerPage,
    		perPageOptions,
    		currentPage,
    		rowCount,
    		pageCount,
    		selected,
    		rows,
    		title,
    		clickable,
    		printable,
    		exportable,
    		columnToCustomize,
    		customizedTargetColor,
    		defaultPerPageStore,
    		columns,
    		handleKeydown,
    		click,
    		sort,
    		$paginated,
    		paginated,
    		paginate,
    		exactSearch,
    		paginatedRows,
    		getList,
    		searchable,
    		searching,
    		perPage,
    		defaultPerPage,
    		process,
    		paged,
    		setSortIcon,
    		setPerPageOptions,
    		previous,
    		prevPaged,
    		prevSearchInput,
    		$defaultPerPageStore,
    		selectedPage,
    		dispatch,
    		isServerProcess,
    		getPagedLocal,
    		updateServer,
    		updatePaged,
    		getPaged$1,
    		update,
    		$$slots,
    		select_change_handler,
    		input_binding,
    		input_input_handler,
    		click_handler,
    		click_handler_1,
    		click_handler_2,
    		click_handler_3,
    		paginate_1_pageCount_binding,
    		paginate_1_selected_binding,
    		$$scope
    	];
    }

    class DataTable extends SvelteComponentDev {
    	constructor(options) {
    		super(options);

    		init(
    			this,
    			options,
    			instance$c,
    			create_fragment$c,
    			safe_not_equal,
    			{
    				title: 12,
    				clickable: 13,
    				printable: 14,
    				exportable: 15,
    				searchable: 29,
    				searching: 30,
    				searchInputRef: 0,
    				searchInput: 1,
    				columnToCustomize: 16,
    				customizedTargetColor: 17,
    				sortable: 2,
    				sortColumn: 3,
    				sortType: 4,
    				defaultPerPageStore: 18,
    				currentPerPage: 5,
    				perPageOptions: 6,
    				currentPage: 7,
    				rowCount: 8,
    				pageCount: 9,
    				selected: 10,
    				perPage: 31,
    				paginate: 25,
    				defaultPerPage: 32,
    				exactSearch: 26,
    				columns: 19,
    				process: 33,
    				rows: 11,
    				paginatedRows: 27,
    				paged: 34,
    				getList: 28,
    				handleKeydown: 20,
    				setSortIcon: 35,
    				setPerPageOptions: 36,
    				click: 21,
    				sort: 22
    			},
    			[-1, -1, -1]
    		);

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "DataTable",
    			options,
    			id: create_fragment$c.name
    		});

    		const { ctx } = this.$$;
    		const props = options.props || {};

    		if (/*columnToCustomize*/ ctx[16] === undefined && !("columnToCustomize" in props)) {
    			console_1.warn("<DataTable> was created without expected prop 'columnToCustomize'");
    		}

    		if (/*customizedTargetColor*/ ctx[17] === undefined && !("customizedTargetColor" in props)) {
    			console_1.warn("<DataTable> was created without expected prop 'customizedTargetColor'");
    		}
    	}

    	get title() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set title(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get clickable() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set clickable(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get printable() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set printable(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get exportable() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set exportable(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get searchable() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set searchable(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get searching() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set searching(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get searchInputRef() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set searchInputRef(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get searchInput() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set searchInput(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get columnToCustomize() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set columnToCustomize(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get customizedTargetColor() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set customizedTargetColor(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get sortable() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set sortable(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get sortColumn() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set sortColumn(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get sortType() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set sortType(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get defaultPerPageStore() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set defaultPerPageStore(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get currentPerPage() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set currentPerPage(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get perPageOptions() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set perPageOptions(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get currentPage() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set currentPage(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get rowCount() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set rowCount(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get pageCount() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set pageCount(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get selected() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set selected(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get perPage() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set perPage(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get paginate() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set paginate(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get defaultPerPage() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set defaultPerPage(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get exactSearch() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set exactSearch(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get columns() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set columns(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get process() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set process(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get rows() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set rows(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get paginatedRows() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set paginatedRows(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get paged() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set paged(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get getList() {
    		throw new Error("<DataTable>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set getList(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get handleKeydown() {
    		return this.$$.ctx[20];
    	}

    	set handleKeydown(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get setSortIcon() {
    		return this.$$.ctx[35];
    	}

    	set setSortIcon(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get setPerPageOptions() {
    		return this.$$.ctx[36];
    	}

    	set setPerPageOptions(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get click() {
    		return this.$$.ctx[21];
    	}

    	set click(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get sort() {
    		return this.$$.ctx[22];
    	}

    	set sort(value) {
    		throw new Error("<DataTable>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}
    }

    /*

    Based off glamor's StyleSheet, thanks Sunil ❤️

    high performance StyleSheet for css-in-js systems

    - uses multiple style tags behind the scenes for millions of rules
    - uses `insertRule` for appending in production for *much* faster performance

    // usage

    import { StyleSheet } from '@emotion/sheet'

    let styleSheet = new StyleSheet({ key: '', container: document.head })

    styleSheet.insert('#box { border: 1px solid red; }')
    - appends a css rule into the stylesheet

    styleSheet.flush()
    - empties the stylesheet of all its contents

    */
    // $FlowFixMe
    function sheetForTag(tag) {
      if (tag.sheet) {
        // $FlowFixMe
        return tag.sheet;
      } // this weirdness brought to you by firefox

      /* istanbul ignore next */


      for (var i = 0; i < document.styleSheets.length; i++) {
        if (document.styleSheets[i].ownerNode === tag) {
          // $FlowFixMe
          return document.styleSheets[i];
        }
      }
    }

    function createStyleElement(options) {
      var tag = document.createElement('style');
      tag.setAttribute('data-emotion', options.key);

      if (options.nonce !== undefined) {
        tag.setAttribute('nonce', options.nonce);
      }

      tag.appendChild(document.createTextNode(''));
      return tag;
    }

    var StyleSheet =
    /*#__PURE__*/
    function () {
      function StyleSheet(options) {
        this.isSpeedy = options.speedy === undefined ? undefined === 'production' : options.speedy;
        this.tags = [];
        this.ctr = 0;
        this.nonce = options.nonce; // key is the value of the data-emotion attribute, it's used to identify different sheets

        this.key = options.key;
        this.container = options.container;
        this.before = null;
      }

      var _proto = StyleSheet.prototype;

      _proto.insert = function insert(rule) {
        // the max length is how many rules we have per style tag, it's 65000 in speedy mode
        // it's 1 in dev because we insert source maps that map a single rule to a location
        // and you can only have one source map per style tag
        if (this.ctr % (this.isSpeedy ? 65000 : 1) === 0) {
          var _tag = createStyleElement(this);

          var before;

          if (this.tags.length === 0) {
            before = this.before;
          } else {
            before = this.tags[this.tags.length - 1].nextSibling;
          }

          this.container.insertBefore(_tag, before);
          this.tags.push(_tag);
        }

        var tag = this.tags[this.tags.length - 1];

        if (this.isSpeedy) {
          var sheet = sheetForTag(tag);

          try {
            // this is a really hot path
            // we check the second character first because having "i"
            // as the second character will happen less often than
            // having "@" as the first character
            var isImportRule = rule.charCodeAt(1) === 105 && rule.charCodeAt(0) === 64; // this is the ultrafast version, works across browsers
            // the big drawback is that the css won't be editable in devtools

            sheet.insertRule(rule, // we need to insert @import rules before anything else
            // otherwise there will be an error
            // technically this means that the @import rules will
            // _usually_(not always since there could be multiple style tags)
            // be the first ones in prod and generally later in dev
            // this shouldn't really matter in the real world though
            // @import is generally only used for font faces from google fonts and etc.
            // so while this could be technically correct then it would be slower and larger
            // for a tiny bit of correctness that won't matter in the real world
            isImportRule ? 0 : sheet.cssRules.length);
          } catch (e) {
            {
              console.warn("There was a problem inserting the following rule: \"" + rule + "\"", e);
            }
          }
        } else {
          tag.appendChild(document.createTextNode(rule));
        }

        this.ctr++;
      };

      _proto.flush = function flush() {
        // $FlowFixMe
        this.tags.forEach(function (tag) {
          return tag.parentNode.removeChild(tag);
        });
        this.tags = [];
        this.ctr = 0;
      };

      return StyleSheet;
    }();

    function stylis_min (W) {
      function M(d, c, e, h, a) {
        for (var m = 0, b = 0, v = 0, n = 0, q, g, x = 0, K = 0, k, u = k = q = 0, l = 0, r = 0, I = 0, t = 0, B = e.length, J = B - 1, y, f = '', p = '', F = '', G = '', C; l < B;) {
          g = e.charCodeAt(l);
          l === J && 0 !== b + n + v + m && (0 !== b && (g = 47 === b ? 10 : 47), n = v = m = 0, B++, J++);

          if (0 === b + n + v + m) {
            if (l === J && (0 < r && (f = f.replace(N, '')), 0 < f.trim().length)) {
              switch (g) {
                case 32:
                case 9:
                case 59:
                case 13:
                case 10:
                  break;

                default:
                  f += e.charAt(l);
              }

              g = 59;
            }

            switch (g) {
              case 123:
                f = f.trim();
                q = f.charCodeAt(0);
                k = 1;

                for (t = ++l; l < B;) {
                  switch (g = e.charCodeAt(l)) {
                    case 123:
                      k++;
                      break;

                    case 125:
                      k--;
                      break;

                    case 47:
                      switch (g = e.charCodeAt(l + 1)) {
                        case 42:
                        case 47:
                          a: {
                            for (u = l + 1; u < J; ++u) {
                              switch (e.charCodeAt(u)) {
                                case 47:
                                  if (42 === g && 42 === e.charCodeAt(u - 1) && l + 2 !== u) {
                                    l = u + 1;
                                    break a;
                                  }

                                  break;

                                case 10:
                                  if (47 === g) {
                                    l = u + 1;
                                    break a;
                                  }

                              }
                            }

                            l = u;
                          }

                      }

                      break;

                    case 91:
                      g++;

                    case 40:
                      g++;

                    case 34:
                    case 39:
                      for (; l++ < J && e.charCodeAt(l) !== g;) {
                      }

                  }

                  if (0 === k) break;
                  l++;
                }

                k = e.substring(t, l);
                0 === q && (q = (f = f.replace(ca, '').trim()).charCodeAt(0));

                switch (q) {
                  case 64:
                    0 < r && (f = f.replace(N, ''));
                    g = f.charCodeAt(1);

                    switch (g) {
                      case 100:
                      case 109:
                      case 115:
                      case 45:
                        r = c;
                        break;

                      default:
                        r = O;
                    }

                    k = M(c, r, k, g, a + 1);
                    t = k.length;
                    0 < A && (r = X(O, f, I), C = H(3, k, r, c, D, z, t, g, a, h), f = r.join(''), void 0 !== C && 0 === (t = (k = C.trim()).length) && (g = 0, k = ''));
                    if (0 < t) switch (g) {
                      case 115:
                        f = f.replace(da, ea);

                      case 100:
                      case 109:
                      case 45:
                        k = f + '{' + k + '}';
                        break;

                      case 107:
                        f = f.replace(fa, '$1 $2');
                        k = f + '{' + k + '}';
                        k = 1 === w || 2 === w && L('@' + k, 3) ? '@-webkit-' + k + '@' + k : '@' + k;
                        break;

                      default:
                        k = f + k, 112 === h && (k = (p += k, ''));
                    } else k = '';
                    break;

                  default:
                    k = M(c, X(c, f, I), k, h, a + 1);
                }

                F += k;
                k = I = r = u = q = 0;
                f = '';
                g = e.charCodeAt(++l);
                break;

              case 125:
              case 59:
                f = (0 < r ? f.replace(N, '') : f).trim();
                if (1 < (t = f.length)) switch (0 === u && (q = f.charCodeAt(0), 45 === q || 96 < q && 123 > q) && (t = (f = f.replace(' ', ':')).length), 0 < A && void 0 !== (C = H(1, f, c, d, D, z, p.length, h, a, h)) && 0 === (t = (f = C.trim()).length) && (f = '\x00\x00'), q = f.charCodeAt(0), g = f.charCodeAt(1), q) {
                  case 0:
                    break;

                  case 64:
                    if (105 === g || 99 === g) {
                      G += f + e.charAt(l);
                      break;
                    }

                  default:
                    58 !== f.charCodeAt(t - 1) && (p += P(f, q, g, f.charCodeAt(2)));
                }
                I = r = u = q = 0;
                f = '';
                g = e.charCodeAt(++l);
            }
          }

          switch (g) {
            case 13:
            case 10:
              47 === b ? b = 0 : 0 === 1 + q && 107 !== h && 0 < f.length && (r = 1, f += '\x00');
              0 < A * Y && H(0, f, c, d, D, z, p.length, h, a, h);
              z = 1;
              D++;
              break;

            case 59:
            case 125:
              if (0 === b + n + v + m) {
                z++;
                break;
              }

            default:
              z++;
              y = e.charAt(l);

              switch (g) {
                case 9:
                case 32:
                  if (0 === n + m + b) switch (x) {
                    case 44:
                    case 58:
                    case 9:
                    case 32:
                      y = '';
                      break;

                    default:
                      32 !== g && (y = ' ');
                  }
                  break;

                case 0:
                  y = '\\0';
                  break;

                case 12:
                  y = '\\f';
                  break;

                case 11:
                  y = '\\v';
                  break;

                case 38:
                  0 === n + b + m && (r = I = 1, y = '\f' + y);
                  break;

                case 108:
                  if (0 === n + b + m + E && 0 < u) switch (l - u) {
                    case 2:
                      112 === x && 58 === e.charCodeAt(l - 3) && (E = x);

                    case 8:
                      111 === K && (E = K);
                  }
                  break;

                case 58:
                  0 === n + b + m && (u = l);
                  break;

                case 44:
                  0 === b + v + n + m && (r = 1, y += '\r');
                  break;

                case 34:
                case 39:
                  0 === b && (n = n === g ? 0 : 0 === n ? g : n);
                  break;

                case 91:
                  0 === n + b + v && m++;
                  break;

                case 93:
                  0 === n + b + v && m--;
                  break;

                case 41:
                  0 === n + b + m && v--;
                  break;

                case 40:
                  if (0 === n + b + m) {
                    if (0 === q) switch (2 * x + 3 * K) {
                      case 533:
                        break;

                      default:
                        q = 1;
                    }
                    v++;
                  }

                  break;

                case 64:
                  0 === b + v + n + m + u + k && (k = 1);
                  break;

                case 42:
                case 47:
                  if (!(0 < n + m + v)) switch (b) {
                    case 0:
                      switch (2 * g + 3 * e.charCodeAt(l + 1)) {
                        case 235:
                          b = 47;
                          break;

                        case 220:
                          t = l, b = 42;
                      }

                      break;

                    case 42:
                      47 === g && 42 === x && t + 2 !== l && (33 === e.charCodeAt(t + 2) && (p += e.substring(t, l + 1)), y = '', b = 0);
                  }
              }

              0 === b && (f += y);
          }

          K = x;
          x = g;
          l++;
        }

        t = p.length;

        if (0 < t) {
          r = c;
          if (0 < A && (C = H(2, p, r, d, D, z, t, h, a, h), void 0 !== C && 0 === (p = C).length)) return G + p + F;
          p = r.join(',') + '{' + p + '}';

          if (0 !== w * E) {
            2 !== w || L(p, 2) || (E = 0);

            switch (E) {
              case 111:
                p = p.replace(ha, ':-moz-$1') + p;
                break;

              case 112:
                p = p.replace(Q, '::-webkit-input-$1') + p.replace(Q, '::-moz-$1') + p.replace(Q, ':-ms-input-$1') + p;
            }

            E = 0;
          }
        }

        return G + p + F;
      }

      function X(d, c, e) {
        var h = c.trim().split(ia);
        c = h;
        var a = h.length,
            m = d.length;

        switch (m) {
          case 0:
          case 1:
            var b = 0;

            for (d = 0 === m ? '' : d[0] + ' '; b < a; ++b) {
              c[b] = Z(d, c[b], e).trim();
            }

            break;

          default:
            var v = b = 0;

            for (c = []; b < a; ++b) {
              for (var n = 0; n < m; ++n) {
                c[v++] = Z(d[n] + ' ', h[b], e).trim();
              }
            }

        }

        return c;
      }

      function Z(d, c, e) {
        var h = c.charCodeAt(0);
        33 > h && (h = (c = c.trim()).charCodeAt(0));

        switch (h) {
          case 38:
            return c.replace(F, '$1' + d.trim());

          case 58:
            return d.trim() + c.replace(F, '$1' + d.trim());

          default:
            if (0 < 1 * e && 0 < c.indexOf('\f')) return c.replace(F, (58 === d.charCodeAt(0) ? '' : '$1') + d.trim());
        }

        return d + c;
      }

      function P(d, c, e, h) {
        var a = d + ';',
            m = 2 * c + 3 * e + 4 * h;

        if (944 === m) {
          d = a.indexOf(':', 9) + 1;
          var b = a.substring(d, a.length - 1).trim();
          b = a.substring(0, d).trim() + b + ';';
          return 1 === w || 2 === w && L(b, 1) ? '-webkit-' + b + b : b;
        }

        if (0 === w || 2 === w && !L(a, 1)) return a;

        switch (m) {
          case 1015:
            return 97 === a.charCodeAt(10) ? '-webkit-' + a + a : a;

          case 951:
            return 116 === a.charCodeAt(3) ? '-webkit-' + a + a : a;

          case 963:
            return 110 === a.charCodeAt(5) ? '-webkit-' + a + a : a;

          case 1009:
            if (100 !== a.charCodeAt(4)) break;

          case 969:
          case 942:
            return '-webkit-' + a + a;

          case 978:
            return '-webkit-' + a + '-moz-' + a + a;

          case 1019:
          case 983:
            return '-webkit-' + a + '-moz-' + a + '-ms-' + a + a;

          case 883:
            if (45 === a.charCodeAt(8)) return '-webkit-' + a + a;
            if (0 < a.indexOf('image-set(', 11)) return a.replace(ja, '$1-webkit-$2') + a;
            break;

          case 932:
            if (45 === a.charCodeAt(4)) switch (a.charCodeAt(5)) {
              case 103:
                return '-webkit-box-' + a.replace('-grow', '') + '-webkit-' + a + '-ms-' + a.replace('grow', 'positive') + a;

              case 115:
                return '-webkit-' + a + '-ms-' + a.replace('shrink', 'negative') + a;

              case 98:
                return '-webkit-' + a + '-ms-' + a.replace('basis', 'preferred-size') + a;
            }
            return '-webkit-' + a + '-ms-' + a + a;

          case 964:
            return '-webkit-' + a + '-ms-flex-' + a + a;

          case 1023:
            if (99 !== a.charCodeAt(8)) break;
            b = a.substring(a.indexOf(':', 15)).replace('flex-', '').replace('space-between', 'justify');
            return '-webkit-box-pack' + b + '-webkit-' + a + '-ms-flex-pack' + b + a;

          case 1005:
            return ka.test(a) ? a.replace(aa, ':-webkit-') + a.replace(aa, ':-moz-') + a : a;

          case 1e3:
            b = a.substring(13).trim();
            c = b.indexOf('-') + 1;

            switch (b.charCodeAt(0) + b.charCodeAt(c)) {
              case 226:
                b = a.replace(G, 'tb');
                break;

              case 232:
                b = a.replace(G, 'tb-rl');
                break;

              case 220:
                b = a.replace(G, 'lr');
                break;

              default:
                return a;
            }

            return '-webkit-' + a + '-ms-' + b + a;

          case 1017:
            if (-1 === a.indexOf('sticky', 9)) break;

          case 975:
            c = (a = d).length - 10;
            b = (33 === a.charCodeAt(c) ? a.substring(0, c) : a).substring(d.indexOf(':', 7) + 1).trim();

            switch (m = b.charCodeAt(0) + (b.charCodeAt(7) | 0)) {
              case 203:
                if (111 > b.charCodeAt(8)) break;

              case 115:
                a = a.replace(b, '-webkit-' + b) + ';' + a;
                break;

              case 207:
              case 102:
                a = a.replace(b, '-webkit-' + (102 < m ? 'inline-' : '') + 'box') + ';' + a.replace(b, '-webkit-' + b) + ';' + a.replace(b, '-ms-' + b + 'box') + ';' + a;
            }

            return a + ';';

          case 938:
            if (45 === a.charCodeAt(5)) switch (a.charCodeAt(6)) {
              case 105:
                return b = a.replace('-items', ''), '-webkit-' + a + '-webkit-box-' + b + '-ms-flex-' + b + a;

              case 115:
                return '-webkit-' + a + '-ms-flex-item-' + a.replace(ba, '') + a;

              default:
                return '-webkit-' + a + '-ms-flex-line-pack' + a.replace('align-content', '').replace(ba, '') + a;
            }
            break;

          case 973:
          case 989:
            if (45 !== a.charCodeAt(3) || 122 === a.charCodeAt(4)) break;

          case 931:
          case 953:
            if (!0 === la.test(d)) return 115 === (b = d.substring(d.indexOf(':') + 1)).charCodeAt(0) ? P(d.replace('stretch', 'fill-available'), c, e, h).replace(':fill-available', ':stretch') : a.replace(b, '-webkit-' + b) + a.replace(b, '-moz-' + b.replace('fill-', '')) + a;
            break;

          case 962:
            if (a = '-webkit-' + a + (102 === a.charCodeAt(5) ? '-ms-' + a : '') + a, 211 === e + h && 105 === a.charCodeAt(13) && 0 < a.indexOf('transform', 10)) return a.substring(0, a.indexOf(';', 27) + 1).replace(ma, '$1-webkit-$2') + a;
        }

        return a;
      }

      function L(d, c) {
        var e = d.indexOf(1 === c ? ':' : '{'),
            h = d.substring(0, 3 !== c ? e : 10);
        e = d.substring(e + 1, d.length - 1);
        return R(2 !== c ? h : h.replace(na, '$1'), e, c);
      }

      function ea(d, c) {
        var e = P(c, c.charCodeAt(0), c.charCodeAt(1), c.charCodeAt(2));
        return e !== c + ';' ? e.replace(oa, ' or ($1)').substring(4) : '(' + c + ')';
      }

      function H(d, c, e, h, a, m, b, v, n, q) {
        for (var g = 0, x = c, w; g < A; ++g) {
          switch (w = S[g].call(B, d, x, e, h, a, m, b, v, n, q)) {
            case void 0:
            case !1:
            case !0:
            case null:
              break;

            default:
              x = w;
          }
        }

        if (x !== c) return x;
      }

      function T(d) {
        switch (d) {
          case void 0:
          case null:
            A = S.length = 0;
            break;

          default:
            if ('function' === typeof d) S[A++] = d;else if ('object' === typeof d) for (var c = 0, e = d.length; c < e; ++c) {
              T(d[c]);
            } else Y = !!d | 0;
        }

        return T;
      }

      function U(d) {
        d = d.prefix;
        void 0 !== d && (R = null, d ? 'function' !== typeof d ? w = 1 : (w = 2, R = d) : w = 0);
        return U;
      }

      function B(d, c) {
        var e = d;
        33 > e.charCodeAt(0) && (e = e.trim());
        V = e;
        e = [V];

        if (0 < A) {
          var h = H(-1, c, e, e, D, z, 0, 0, 0, 0);
          void 0 !== h && 'string' === typeof h && (c = h);
        }

        var a = M(O, e, c, 0, 0);
        0 < A && (h = H(-2, a, e, e, D, z, a.length, 0, 0, 0), void 0 !== h && (a = h));
        V = '';
        E = 0;
        z = D = 1;
        return a;
      }

      var ca = /^\0+/g,
          N = /[\0\r\f]/g,
          aa = /: */g,
          ka = /zoo|gra/,
          ma = /([,: ])(transform)/g,
          ia = /,\r+?/g,
          F = /([\t\r\n ])*\f?&/g,
          fa = /@(k\w+)\s*(\S*)\s*/,
          Q = /::(place)/g,
          ha = /:(read-only)/g,
          G = /[svh]\w+-[tblr]{2}/,
          da = /\(\s*(.*)\s*\)/g,
          oa = /([\s\S]*?);/g,
          ba = /-self|flex-/g,
          na = /[^]*?(:[rp][el]a[\w-]+)[^]*/,
          la = /stretch|:\s*\w+\-(?:conte|avail)/,
          ja = /([^-])(image-set\()/,
          z = 1,
          D = 1,
          E = 0,
          w = 1,
          O = [],
          S = [],
          A = 0,
          R = null,
          Y = 0,
          V = '';
      B.use = T;
      B.set = U;
      void 0 !== W && U(W);
      return B;
    }

    var weakMemoize = function weakMemoize(func) {
      // $FlowFixMe flow doesn't include all non-primitive types as allowed for weakmaps
      var cache = new WeakMap();
      return function (arg) {
        if (cache.has(arg)) {
          // $FlowFixMe
          return cache.get(arg);
        }

        var ret = func(arg);
        cache.set(arg, ret);
        return ret;
      };
    };

    // https://github.com/thysultan/stylis.js/tree/master/plugins/rule-sheet
    // inlined to avoid umd wrapper and peerDep warnings/installing stylis
    // since we use stylis after closure compiler
    var delimiter = '/*|*/';
    var needle = delimiter + '}';

    function toSheet(block) {
      if (block) {
        Sheet.current.insert(block + '}');
      }
    }

    var Sheet = {
      current: null
    };
    var ruleSheet = function ruleSheet(context, content, selectors, parents, line, column, length, ns, depth, at) {
      switch (context) {
        // property
        case 1:
          {
            switch (content.charCodeAt(0)) {
              case 64:
                {
                  // @import
                  Sheet.current.insert(content + ';');
                  return '';
                }
              // charcode for l

              case 108:
                {
                  // charcode for b
                  // this ignores label
                  if (content.charCodeAt(2) === 98) {
                    return '';
                  }
                }
            }

            break;
          }
        // selector

        case 2:
          {
            if (ns === 0) return content + delimiter;
            break;
          }
        // at-rule

        case 3:
          {
            switch (ns) {
              // @font-face, @page
              case 102:
              case 112:
                {
                  Sheet.current.insert(selectors[0] + content);
                  return '';
                }

              default:
                {
                  return content + (at === 0 ? delimiter : '');
                }
            }
          }

        case -2:
          {
            content.split(needle).forEach(toSheet);
          }
      }
    };
    var removeLabel = function removeLabel(context, content) {
      if (context === 1 && // charcode for l
      content.charCodeAt(0) === 108 && // charcode for b
      content.charCodeAt(2) === 98 // this ignores label
      ) {
          return '';
        }
    };

    var isBrowser = typeof document !== 'undefined';
    var rootServerStylisCache = {};
    var getServerStylisCache = isBrowser ? undefined : weakMemoize(function () {
      var getCache = weakMemoize(function () {
        return {};
      });
      var prefixTrueCache = {};
      var prefixFalseCache = {};
      return function (prefix) {
        if (prefix === undefined || prefix === true) {
          return prefixTrueCache;
        }

        if (prefix === false) {
          return prefixFalseCache;
        }

        return getCache(prefix);
      };
    });

    var createCache = function createCache(options) {
      if (options === undefined) options = {};
      var key = options.key || 'css';
      var stylisOptions;

      if (options.prefix !== undefined) {
        stylisOptions = {
          prefix: options.prefix
        };
      }

      var stylis = new stylis_min(stylisOptions);

      {
        // $FlowFixMe
        if (/[^a-z-]/.test(key)) {
          throw new Error("Emotion key must only contain lower case alphabetical characters and - but \"" + key + "\" was passed");
        }
      }

      var inserted = {}; // $FlowFixMe

      var container;

      if (isBrowser) {
        container = options.container || document.head;
        var nodes = document.querySelectorAll("style[data-emotion-" + key + "]");
        Array.prototype.forEach.call(nodes, function (node) {
          var attrib = node.getAttribute("data-emotion-" + key); // $FlowFixMe

          attrib.split(' ').forEach(function (id) {
            inserted[id] = true;
          });

          if (node.parentNode !== container) {
            container.appendChild(node);
          }
        });
      }

      var _insert;

      if (isBrowser) {
        stylis.use(options.stylisPlugins)(ruleSheet);

        _insert = function insert(selector, serialized, sheet, shouldCache) {
          var name = serialized.name;
          Sheet.current = sheet;

          if ( serialized.map !== undefined) {
            var map = serialized.map;
            Sheet.current = {
              insert: function insert(rule) {
                sheet.insert(rule + map);
              }
            };
          }

          stylis(selector, serialized.styles);

          if (shouldCache) {
            cache.inserted[name] = true;
          }
        };
      } else {
        stylis.use(removeLabel);
        var serverStylisCache = rootServerStylisCache;

        if (options.stylisPlugins || options.prefix !== undefined) {
          stylis.use(options.stylisPlugins); // $FlowFixMe

          serverStylisCache = getServerStylisCache(options.stylisPlugins || rootServerStylisCache)(options.prefix);
        }

        var getRules = function getRules(selector, serialized) {
          var name = serialized.name;

          if (serverStylisCache[name] === undefined) {
            serverStylisCache[name] = stylis(selector, serialized.styles);
          }

          return serverStylisCache[name];
        };

        _insert = function _insert(selector, serialized, sheet, shouldCache) {
          var name = serialized.name;
          var rules = getRules(selector, serialized);

          if (cache.compat === undefined) {
            // in regular mode, we don't set the styles on the inserted cache
            // since we don't need to and that would be wasting memory
            // we return them so that they are rendered in a style tag
            if (shouldCache) {
              cache.inserted[name] = true;
            }

            return rules;
          } else {
            // in compat mode, we put the styles on the inserted cache so
            // that emotion-server can pull out the styles
            // except when we don't want to cache it which was in Global but now
            // is nowhere but we don't want to do a major right now
            // and just in case we're going to leave the case here
            // it's also not affecting client side bundle size
            // so it's really not a big deal
            if (shouldCache) {
              cache.inserted[name] = rules;
            } else {
              return rules;
            }
          }
        };
      }

      {
        // https://esbench.com/bench/5bf7371a4cd7e6009ef61d0a
        var commentStart = /\/\*/g;
        var commentEnd = /\*\//g;
        stylis.use(function (context, content) {
          switch (context) {
            case -1:
              {
                while (commentStart.test(content)) {
                  commentEnd.lastIndex = commentStart.lastIndex;

                  if (commentEnd.test(content)) {
                    commentStart.lastIndex = commentEnd.lastIndex;
                    continue;
                  }

                  throw new Error('Your styles have an unterminated comment ("/*" without corresponding "*/").');
                }

                commentStart.lastIndex = 0;
                break;
              }
          }
        });
        stylis.use(function (context, content, selectors) {
          switch (context) {
            case -1:
              {
                var flag = 'emotion-disable-server-rendering-unsafe-selector-warning-please-do-not-use-this-the-warning-exists-for-a-reason';
                var unsafePseudoClasses = content.match(/(:first|:nth|:nth-last)-child/g);

                if (unsafePseudoClasses && cache.compat !== true) {
                  unsafePseudoClasses.forEach(function (unsafePseudoClass) {
                    var ignoreRegExp = new RegExp(unsafePseudoClass + ".*\\/\\* " + flag + " \\*\\/");
                    var ignore = ignoreRegExp.test(content);

                    if (unsafePseudoClass && !ignore) {
                      console.error("The pseudo class \"" + unsafePseudoClass + "\" is potentially unsafe when doing server-side rendering. Try changing it to \"" + unsafePseudoClass.split('-child')[0] + "-of-type\".");
                    }
                  });
                }

                break;
              }
          }
        });
      }

      var cache = {
        key: key,
        sheet: new StyleSheet({
          key: key,
          container: container,
          nonce: options.nonce,
          speedy: options.speedy
        }),
        nonce: options.nonce,
        inserted: inserted,
        registered: {},
        insert: _insert
      };
      return cache;
    };

    /* eslint-disable */
    // Inspired by https://github.com/garycourt/murmurhash-js
    // Ported from https://github.com/aappleby/smhasher/blob/61a0530f28277f2e850bfc39600ce61d02b518de/src/MurmurHash2.cpp#L37-L86
    function murmur2(str) {
      // 'm' and 'r' are mixing constants generated offline.
      // They're not really 'magic', they just happen to work well.
      // const m = 0x5bd1e995;
      // const r = 24;
      // Initialize the hash
      var h = 0; // Mix 4 bytes at a time into the hash

      var k,
          i = 0,
          len = str.length;

      for (; len >= 4; ++i, len -= 4) {
        k = str.charCodeAt(i) & 0xff | (str.charCodeAt(++i) & 0xff) << 8 | (str.charCodeAt(++i) & 0xff) << 16 | (str.charCodeAt(++i) & 0xff) << 24;
        k =
        /* Math.imul(k, m): */
        (k & 0xffff) * 0x5bd1e995 + ((k >>> 16) * 0xe995 << 16);
        k ^=
        /* k >>> r: */
        k >>> 24;
        h =
        /* Math.imul(k, m): */
        (k & 0xffff) * 0x5bd1e995 + ((k >>> 16) * 0xe995 << 16) ^
        /* Math.imul(h, m): */
        (h & 0xffff) * 0x5bd1e995 + ((h >>> 16) * 0xe995 << 16);
      } // Handle the last few bytes of the input array


      switch (len) {
        case 3:
          h ^= (str.charCodeAt(i + 2) & 0xff) << 16;

        case 2:
          h ^= (str.charCodeAt(i + 1) & 0xff) << 8;

        case 1:
          h ^= str.charCodeAt(i) & 0xff;
          h =
          /* Math.imul(h, m): */
          (h & 0xffff) * 0x5bd1e995 + ((h >>> 16) * 0xe995 << 16);
      } // Do a few final mixes of the hash to ensure the last few
      // bytes are well-incorporated.


      h ^= h >>> 13;
      h =
      /* Math.imul(h, m): */
      (h & 0xffff) * 0x5bd1e995 + ((h >>> 16) * 0xe995 << 16);
      return ((h ^ h >>> 15) >>> 0).toString(36);
    }

    var unitlessKeys = {
      animationIterationCount: 1,
      borderImageOutset: 1,
      borderImageSlice: 1,
      borderImageWidth: 1,
      boxFlex: 1,
      boxFlexGroup: 1,
      boxOrdinalGroup: 1,
      columnCount: 1,
      columns: 1,
      flex: 1,
      flexGrow: 1,
      flexPositive: 1,
      flexShrink: 1,
      flexNegative: 1,
      flexOrder: 1,
      gridRow: 1,
      gridRowEnd: 1,
      gridRowSpan: 1,
      gridRowStart: 1,
      gridColumn: 1,
      gridColumnEnd: 1,
      gridColumnSpan: 1,
      gridColumnStart: 1,
      msGridRow: 1,
      msGridRowSpan: 1,
      msGridColumn: 1,
      msGridColumnSpan: 1,
      fontWeight: 1,
      lineHeight: 1,
      opacity: 1,
      order: 1,
      orphans: 1,
      tabSize: 1,
      widows: 1,
      zIndex: 1,
      zoom: 1,
      WebkitLineClamp: 1,
      // SVG-related properties
      fillOpacity: 1,
      floodOpacity: 1,
      stopOpacity: 1,
      strokeDasharray: 1,
      strokeDashoffset: 1,
      strokeMiterlimit: 1,
      strokeOpacity: 1,
      strokeWidth: 1
    };

    function memoize(fn) {
      var cache = {};
      return function (arg) {
        if (cache[arg] === undefined) cache[arg] = fn(arg);
        return cache[arg];
      };
    }

    var ILLEGAL_ESCAPE_SEQUENCE_ERROR = "You have illegal escape sequence in your template literal, most likely inside content's property value.\nBecause you write your CSS inside a JavaScript string you actually have to do double escaping, so for example \"content: '\\00d7';\" should become \"content: '\\\\00d7';\".\nYou can read more about this here:\nhttps://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals#ES2018_revision_of_illegal_escape_sequences";
    var UNDEFINED_AS_OBJECT_KEY_ERROR = "You have passed in falsy value as style object's key (can happen when in example you pass unexported component as computed key).";
    var hyphenateRegex = /[A-Z]|^ms/g;
    var animationRegex = /_EMO_([^_]+?)_([^]*?)_EMO_/g;

    var isCustomProperty = function isCustomProperty(property) {
      return property.charCodeAt(1) === 45;
    };

    var isProcessableValue = function isProcessableValue(value) {
      return value != null && typeof value !== 'boolean';
    };

    var processStyleName = memoize(function (styleName) {
      return isCustomProperty(styleName) ? styleName : styleName.replace(hyphenateRegex, '-$&').toLowerCase();
    });

    var processStyleValue = function processStyleValue(key, value) {
      switch (key) {
        case 'animation':
        case 'animationName':
          {
            if (typeof value === 'string') {
              return value.replace(animationRegex, function (match, p1, p2) {
                cursor = {
                  name: p1,
                  styles: p2,
                  next: cursor
                };
                return p1;
              });
            }
          }
      }

      if (unitlessKeys[key] !== 1 && !isCustomProperty(key) && typeof value === 'number' && value !== 0) {
        return value + 'px';
      }

      return value;
    };

    {
      var contentValuePattern = /(attr|calc|counters?|url)\(/;
      var contentValues = ['normal', 'none', 'counter', 'open-quote', 'close-quote', 'no-open-quote', 'no-close-quote', 'initial', 'inherit', 'unset'];
      var oldProcessStyleValue = processStyleValue;
      var msPattern = /^-ms-/;
      var hyphenPattern = /-(.)/g;
      var hyphenatedCache = {};

      processStyleValue = function processStyleValue(key, value) {
        if (key === 'content') {
          if (typeof value !== 'string' || contentValues.indexOf(value) === -1 && !contentValuePattern.test(value) && (value.charAt(0) !== value.charAt(value.length - 1) || value.charAt(0) !== '"' && value.charAt(0) !== "'")) {
            console.error("You seem to be using a value for 'content' without quotes, try replacing it with `content: '\"" + value + "\"'`");
          }
        }

        var processed = oldProcessStyleValue(key, value);

        if (processed !== '' && !isCustomProperty(key) && key.indexOf('-') !== -1 && hyphenatedCache[key] === undefined) {
          hyphenatedCache[key] = true;
          console.error("Using kebab-case for css properties in objects is not supported. Did you mean " + key.replace(msPattern, 'ms-').replace(hyphenPattern, function (str, _char) {
            return _char.toUpperCase();
          }) + "?");
        }

        return processed;
      };
    }

    var shouldWarnAboutInterpolatingClassNameFromCss = true;

    function handleInterpolation(mergedProps, registered, interpolation, couldBeSelectorInterpolation) {
      if (interpolation == null) {
        return '';
      }

      if (interpolation.__emotion_styles !== undefined) {
        if ( interpolation.toString() === 'NO_COMPONENT_SELECTOR') {
          throw new Error('Component selectors can only be used in conjunction with babel-plugin-emotion.');
        }

        return interpolation;
      }

      switch (typeof interpolation) {
        case 'boolean':
          {
            return '';
          }

        case 'object':
          {
            if (interpolation.anim === 1) {
              cursor = {
                name: interpolation.name,
                styles: interpolation.styles,
                next: cursor
              };
              return interpolation.name;
            }

            if (interpolation.styles !== undefined) {
              var next = interpolation.next;

              if (next !== undefined) {
                // not the most efficient thing ever but this is a pretty rare case
                // and there will be very few iterations of this generally
                while (next !== undefined) {
                  cursor = {
                    name: next.name,
                    styles: next.styles,
                    next: cursor
                  };
                  next = next.next;
                }
              }

              var styles = interpolation.styles + ";";

              if ( interpolation.map !== undefined) {
                styles += interpolation.map;
              }

              return styles;
            }

            return createStringFromObject(mergedProps, registered, interpolation);
          }

        case 'function':
          {
            if (mergedProps !== undefined) {
              var previousCursor = cursor;
              var result = interpolation(mergedProps);
              cursor = previousCursor;
              return handleInterpolation(mergedProps, registered, result, couldBeSelectorInterpolation);
            } else {
              console.error('Functions that are interpolated in css calls will be stringified.\n' + 'If you want to have a css call based on props, create a function that returns a css call like this\n' + 'let dynamicStyle = (props) => css`color: ${props.color}`\n' + 'It can be called directly with props or interpolated in a styled call like this\n' + "let SomeComponent = styled('div')`${dynamicStyle}`");
            }

            break;
          }

        case 'string':
          {
            var matched = [];
            var replaced = interpolation.replace(animationRegex, function (match, p1, p2) {
              var fakeVarName = "animation" + matched.length;
              matched.push("const " + fakeVarName + " = keyframes`" + p2.replace(/^@keyframes animation-\w+/, '') + "`");
              return "${" + fakeVarName + "}";
            });

            if (matched.length) {
              console.error('`keyframes` output got interpolated into plain string, please wrap it with `css`.\n\n' + 'Instead of doing this:\n\n' + [].concat(matched, ["`" + replaced + "`"]).join('\n') + '\n\nYou should wrap it with `css` like this:\n\n' + ("css`" + replaced + "`"));
            }
          }

          break;
      } // finalize string values (regular strings and functions interpolated into css calls)


      if (registered == null) {
        return interpolation;
      }

      var cached = registered[interpolation];

      if ( couldBeSelectorInterpolation && shouldWarnAboutInterpolatingClassNameFromCss && cached !== undefined) {
        console.error('Interpolating a className from css`` is not recommended and will cause problems with composition.\n' + 'Interpolating a className from css`` will be completely unsupported in a future major version of Emotion');
        shouldWarnAboutInterpolatingClassNameFromCss = false;
      }

      return cached !== undefined && !couldBeSelectorInterpolation ? cached : interpolation;
    }

    function createStringFromObject(mergedProps, registered, obj) {
      var string = '';

      if (Array.isArray(obj)) {
        for (var i = 0; i < obj.length; i++) {
          string += handleInterpolation(mergedProps, registered, obj[i], false);
        }
      } else {
        for (var _key in obj) {
          var value = obj[_key];

          if (typeof value !== 'object') {
            if (registered != null && registered[value] !== undefined) {
              string += _key + "{" + registered[value] + "}";
            } else if (isProcessableValue(value)) {
              string += processStyleName(_key) + ":" + processStyleValue(_key, value) + ";";
            }
          } else {
            if (_key === 'NO_COMPONENT_SELECTOR' && undefined !== 'production') {
              throw new Error('Component selectors can only be used in conjunction with babel-plugin-emotion.');
            }

            if (Array.isArray(value) && typeof value[0] === 'string' && (registered == null || registered[value[0]] === undefined)) {
              for (var _i = 0; _i < value.length; _i++) {
                if (isProcessableValue(value[_i])) {
                  string += processStyleName(_key) + ":" + processStyleValue(_key, value[_i]) + ";";
                }
              }
            } else {
              var interpolated = handleInterpolation(mergedProps, registered, value, false);

              switch (_key) {
                case 'animation':
                case 'animationName':
                  {
                    string += processStyleName(_key) + ":" + interpolated + ";";
                    break;
                  }

                default:
                  {
                    if ( _key === 'undefined') {
                      console.error(UNDEFINED_AS_OBJECT_KEY_ERROR);
                    }

                    string += _key + "{" + interpolated + "}";
                  }
              }
            }
          }
        }
      }

      return string;
    }

    var labelPattern = /label:\s*([^\s;\n{]+)\s*;/g;
    var sourceMapPattern;

    {
      sourceMapPattern = /\/\*#\ssourceMappingURL=data:application\/json;\S+\s+\*\//;
    } // this is the cursor for keyframes
    // keyframes are stored on the SerializedStyles object as a linked list


    var cursor;
    var serializeStyles = function serializeStyles(args, registered, mergedProps) {
      if (args.length === 1 && typeof args[0] === 'object' && args[0] !== null && args[0].styles !== undefined) {
        return args[0];
      }

      var stringMode = true;
      var styles = '';
      cursor = undefined;
      var strings = args[0];

      if (strings == null || strings.raw === undefined) {
        stringMode = false;
        styles += handleInterpolation(mergedProps, registered, strings, false);
      } else {
        if ( strings[0] === undefined) {
          console.error(ILLEGAL_ESCAPE_SEQUENCE_ERROR);
        }

        styles += strings[0];
      } // we start at 1 since we've already handled the first arg


      for (var i = 1; i < args.length; i++) {
        styles += handleInterpolation(mergedProps, registered, args[i], styles.charCodeAt(styles.length - 1) === 46);

        if (stringMode) {
          if ( strings[i] === undefined) {
            console.error(ILLEGAL_ESCAPE_SEQUENCE_ERROR);
          }

          styles += strings[i];
        }
      }

      var sourceMap;

      {
        styles = styles.replace(sourceMapPattern, function (match) {
          sourceMap = match;
          return '';
        });
      } // using a global regex with .exec is stateful so lastIndex has to be reset each time


      labelPattern.lastIndex = 0;
      var identifierName = '';
      var match; // https://esbench.com/bench/5b809c2cf2949800a0f61fb5

      while ((match = labelPattern.exec(styles)) !== null) {
        identifierName += '-' + // $FlowFixMe we know it's not null
        match[1];
      }

      var name = murmur2(styles) + identifierName;

      {
        // $FlowFixMe SerializedStyles type doesn't have toString property (and we don't want to add it)
        return {
          name: name,
          styles: styles,
          map: sourceMap,
          next: cursor,
          toString: function toString() {
            return "You have tried to stringify object returned from `css` function. It isn't supposed to be used directly (e.g. as value of the `className` prop), but rather handed to emotion so it can handle it (e.g. as value of `css` prop).";
          }
        };
      }
    };

    var isBrowser$1 = typeof document !== 'undefined';
    function getRegisteredStyles(registered, registeredStyles, classNames) {
      var rawClassName = '';
      classNames.split(' ').forEach(function (className) {
        if (registered[className] !== undefined) {
          registeredStyles.push(registered[className]);
        } else {
          rawClassName += className + " ";
        }
      });
      return rawClassName;
    }
    var insertStyles = function insertStyles(cache, serialized, isStringTag) {
      var className = cache.key + "-" + serialized.name;

      if ( // we only need to add the styles to the registered cache if the
      // class name could be used further down
      // the tree but if it's a string tag, we know it won't
      // so we don't have to add it to registered cache.
      // this improves memory usage since we can avoid storing the whole style string
      (isStringTag === false || // we need to always store it if we're in compat mode and
      // in node since emotion-server relies on whether a style is in
      // the registered cache to know whether a style is global or not
      // also, note that this check will be dead code eliminated in the browser
      isBrowser$1 === false && cache.compat !== undefined) && cache.registered[className] === undefined) {
        cache.registered[className] = serialized.styles;
      }

      if (cache.inserted[serialized.name] === undefined) {
        var stylesForSSR = '';
        var current = serialized;

        do {
          var maybeStyles = cache.insert("." + className, current, cache.sheet, true);

          if (!isBrowser$1 && maybeStyles !== undefined) {
            stylesForSSR += maybeStyles;
          }

          current = current.next;
        } while (current !== undefined);

        if (!isBrowser$1 && stylesForSSR.length !== 0) {
          return stylesForSSR;
        }
      }
    };

    function insertWithoutScoping(cache, serialized) {
      if (cache.inserted[serialized.name] === undefined) {
        return cache.insert('', serialized, cache.sheet, true);
      }
    }

    function merge(registered, css, className) {
      var registeredStyles = [];
      var rawClassName = getRegisteredStyles(registered, registeredStyles, className);

      if (registeredStyles.length < 2) {
        return className;
      }

      return rawClassName + css(registeredStyles);
    }

    var createEmotion = function createEmotion(options) {
      var cache = createCache(options); // $FlowFixMe

      cache.sheet.speedy = function (value) {
        if ( this.ctr !== 0) {
          throw new Error('speedy must be changed before any rules are inserted');
        }

        this.isSpeedy = value;
      };

      cache.compat = true;

      var css = function css() {
        for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
          args[_key] = arguments[_key];
        }

        var serialized = serializeStyles(args, cache.registered, undefined);
        insertStyles(cache, serialized, false);
        return cache.key + "-" + serialized.name;
      };

      var keyframes = function keyframes() {
        for (var _len2 = arguments.length, args = new Array(_len2), _key2 = 0; _key2 < _len2; _key2++) {
          args[_key2] = arguments[_key2];
        }

        var serialized = serializeStyles(args, cache.registered);
        var animation = "animation-" + serialized.name;
        insertWithoutScoping(cache, {
          name: serialized.name,
          styles: "@keyframes " + animation + "{" + serialized.styles + "}"
        });
        return animation;
      };

      var injectGlobal = function injectGlobal() {
        for (var _len3 = arguments.length, args = new Array(_len3), _key3 = 0; _key3 < _len3; _key3++) {
          args[_key3] = arguments[_key3];
        }

        var serialized = serializeStyles(args, cache.registered);
        insertWithoutScoping(cache, serialized);
      };

      var cx = function cx() {
        for (var _len4 = arguments.length, args = new Array(_len4), _key4 = 0; _key4 < _len4; _key4++) {
          args[_key4] = arguments[_key4];
        }

        return merge(cache.registered, css, classnames(args));
      };

      return {
        css: css,
        cx: cx,
        injectGlobal: injectGlobal,
        keyframes: keyframes,
        hydrate: function hydrate(ids) {
          ids.forEach(function (key) {
            cache.inserted[key] = true;
          });
        },
        flush: function flush() {
          cache.registered = {};
          cache.inserted = {};
          cache.sheet.flush();
        },
        // $FlowFixMe
        sheet: cache.sheet,
        cache: cache,
        getRegisteredStyles: getRegisteredStyles.bind(null, cache.registered),
        merge: merge.bind(null, cache.registered, css)
      };
    };

    var classnames = function classnames(args) {
      var cls = '';

      for (var i = 0; i < args.length; i++) {
        var arg = args[i];
        if (arg == null) continue;
        var toAdd = void 0;

        switch (typeof arg) {
          case 'boolean':
            break;

          case 'object':
            {
              if (Array.isArray(arg)) {
                toAdd = classnames(arg);
              } else {
                toAdd = '';

                for (var k in arg) {
                  if (arg[k] && k) {
                    toAdd && (toAdd += ' ');
                    toAdd += k;
                  }
                }
              }

              break;
            }

          default:
            {
              toAdd = arg;
            }
        }

        if (toAdd) {
          cls && (cls += ' ');
          cls += toAdd;
        }
      }

      return cls;
    };

    var _createEmotion = createEmotion(),
        keyframes = _createEmotion.keyframes,
        css = _createEmotion.css;

    /* node_modules\svelte-loading-spinners\src\Circle2.svelte generated by Svelte v3.23.0 */
    const file$9 = "node_modules\\svelte-loading-spinners\\src\\Circle2.svelte";

    function create_fragment$d(ctx) {
    	let div;
    	let div_class_value;

    	const block = {
    		c: function create() {
    			div = element("div");
    			this.h();
    		},
    		l: function claim(nodes) {
    			div = claim_element(nodes, "DIV", { class: true });
    			children(div).forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(div, "class", div_class_value = "" + (/*circle*/ ctx[0] + " " + /*$$props*/ ctx[1].class));
    			add_location(div, file$9, 52, 0, 1222);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div, anchor);
    		},
    		p: function update(ctx, [dirty]) {
    			if (dirty & /*$$props*/ 2 && div_class_value !== (div_class_value = "" + (/*circle*/ ctx[0] + " " + /*$$props*/ ctx[1].class))) {
    				attr_dev(div, "class", div_class_value);
    			}
    		},
    		i: noop,
    		o: noop,
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$d.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$d($$self, $$props, $$invalidate) {
    	let { size = 60 } = $$props;
    	let { unit = "px" } = $$props;
    	let { colorOuter = "#FF3E00" } = $$props;
    	let { colorCenter = "#40B3FF" } = $$props;
    	let { colorInner = "#676778" } = $$props;

    	const circleSpin = keyframes`
  0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  `;

    	const circle = css`
    width: ${size + unit};
    height: ${size + unit};
    box-sizing: border-box;
    position: relative;
    border: 3px solid transparent;
    border-top-color: ${colorOuter};
    border-radius: 50%;
    animation: ${circleSpin} 2s linear infinite;
    :before,
    :after {
      content: "";
      box-sizing: border-box;
      position: absolute;
      border: 3px solid transparent;
      border-radius: 50%;
    }
    &:after {
      border-top-color: ${colorInner};
      top: 9px;
      left: 9px;
      right: 9px;
      bottom: 9px;
      animation: ${circleSpin} 1.5s linear infinite;
    }
    :before {
      border-top-color: ${colorCenter};
      top: 3px;
      left: 3px;
      right: 3px;
      bottom: 3px;
      animation: ${circleSpin} 3s linear infinite;
    }
  `;

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("Circle2", $$slots, []);

    	$$self.$set = $$new_props => {
    		$$invalidate(1, $$props = assign(assign({}, $$props), exclude_internal_props($$new_props)));
    		if ("size" in $$new_props) $$invalidate(2, size = $$new_props.size);
    		if ("unit" in $$new_props) $$invalidate(3, unit = $$new_props.unit);
    		if ("colorOuter" in $$new_props) $$invalidate(4, colorOuter = $$new_props.colorOuter);
    		if ("colorCenter" in $$new_props) $$invalidate(5, colorCenter = $$new_props.colorCenter);
    		if ("colorInner" in $$new_props) $$invalidate(6, colorInner = $$new_props.colorInner);
    	};

    	$$self.$capture_state = () => ({
    		css,
    		keyframes,
    		size,
    		unit,
    		colorOuter,
    		colorCenter,
    		colorInner,
    		circleSpin,
    		circle
    	});

    	$$self.$inject_state = $$new_props => {
    		$$invalidate(1, $$props = assign(assign({}, $$props), $$new_props));
    		if ("size" in $$props) $$invalidate(2, size = $$new_props.size);
    		if ("unit" in $$props) $$invalidate(3, unit = $$new_props.unit);
    		if ("colorOuter" in $$props) $$invalidate(4, colorOuter = $$new_props.colorOuter);
    		if ("colorCenter" in $$props) $$invalidate(5, colorCenter = $$new_props.colorCenter);
    		if ("colorInner" in $$props) $$invalidate(6, colorInner = $$new_props.colorInner);
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	$$props = exclude_internal_props($$props);
    	return [circle, $$props, size, unit, colorOuter, colorCenter, colorInner];
    }

    class Circle2 extends SvelteComponentDev {
    	constructor(options) {
    		super(options);

    		init(this, options, instance$d, create_fragment$d, safe_not_equal, {
    			size: 2,
    			unit: 3,
    			colorOuter: 4,
    			colorCenter: 5,
    			colorInner: 6
    		});

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "Circle2",
    			options,
    			id: create_fragment$d.name
    		});
    	}

    	get size() {
    		throw new Error("<Circle2>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set size(value) {
    		throw new Error("<Circle2>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get unit() {
    		throw new Error("<Circle2>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set unit(value) {
    		throw new Error("<Circle2>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get colorOuter() {
    		throw new Error("<Circle2>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set colorOuter(value) {
    		throw new Error("<Circle2>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get colorCenter() {
    		throw new Error("<Circle2>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set colorCenter(value) {
    		throw new Error("<Circle2>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get colorInner() {
    		throw new Error("<Circle2>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set colorInner(value) {
    		throw new Error("<Circle2>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}
    }

    /* src\components\Spinner.svelte generated by Svelte v3.23.0 */
    const file$a = "src\\components\\Spinner.svelte";

    function create_fragment$e(ctx) {
    	let div1;
    	let div0;
    	let current;
    	const circle2 = new Circle2({ $$inline: true });

    	const block = {
    		c: function create() {
    			div1 = element("div");
    			div0 = element("div");
    			create_component(circle2.$$.fragment);
    			this.h();
    		},
    		l: function claim(nodes) {
    			div1 = claim_element(nodes, "DIV", { class: true });
    			var div1_nodes = children(div1);
    			div0 = claim_element(div1_nodes, "DIV", { class: true });
    			var div0_nodes = children(div0);
    			claim_component(circle2.$$.fragment, div0_nodes);
    			div0_nodes.forEach(detach_dev);
    			div1_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(div0, "class", "px-4 m-2");
    			add_location(div0, file$a, 5, 2, 132);
    			attr_dev(div1, "class", "flex flex-wrap absolute top-2 right-0");
    			add_location(div1, file$a, 4, 0, 77);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div1, anchor);
    			append_dev(div1, div0);
    			mount_component(circle2, div0, null);
    			current = true;
    		},
    		p: noop,
    		i: function intro(local) {
    			if (current) return;
    			transition_in(circle2.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(circle2.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div1);
    			destroy_component(circle2);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$e.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$e($$self, $$props, $$invalidate) {
    	const writable_props = [];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console.warn(`<Spinner> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("Spinner", $$slots, []);
    	$$self.$capture_state = () => ({ Circle2 });
    	return [];
    }

    class Spinner extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance$e, create_fragment$e, safe_not_equal, {});

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "Spinner",
    			options,
    			id: create_fragment$e.name
    		});
    	}
    }

    const getData = postURL => {
        return (async () => {
            const response = await fetch(postURL)
                .then(response => response.json())
                .then(json => json)
                .catch(error => {
                    return error;
                });
            return response;
        })();
    };

    /* src\components\select\VirtualList.svelte generated by Svelte v3.23.0 */
    const file$b = "src\\components\\select\\VirtualList.svelte";
    const get_default_slot_changes$1 = dirty => ({ item: dirty & /*visible*/ 16 });
    const get_default_slot_context$1 = ctx => ({ item: /*row*/ ctx[26].data });

    function get_each_context$1(ctx, list, i) {
    	const child_ctx = ctx.slice();
    	child_ctx[26] = list[i];
    	return child_ctx;
    }

    // (150:32) Missing template
    function fallback_block(ctx) {
    	let t;

    	const block = {
    		c: function create() {
    			t = text("Missing template");
    		},
    		l: function claim(nodes) {
    			t = claim_text(nodes, "Missing template");
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, t, anchor);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(t);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: fallback_block.name,
    		type: "fallback",
    		source: "(150:32) Missing template",
    		ctx
    	});

    	return block;
    }

    // (148:4) {#each visible as row (row.index)}
    function create_each_block$1(key_1, ctx) {
    	let svelte_virtual_list_row;
    	let t;
    	let current;
    	const default_slot_template = /*$$slots*/ ctx[22].default;
    	const default_slot = create_slot(default_slot_template, ctx, /*$$scope*/ ctx[21], get_default_slot_context$1);
    	const default_slot_or_fallback = default_slot || fallback_block(ctx);

    	const block = {
    		key: key_1,
    		first: null,
    		c: function create() {
    			svelte_virtual_list_row = element("svelte-virtual-list-row");
    			if (default_slot_or_fallback) default_slot_or_fallback.c();
    			t = space();
    			this.h();
    		},
    		l: function claim(nodes) {
    			svelte_virtual_list_row = claim_element(nodes, "SVELTE-VIRTUAL-LIST-ROW", { class: true });
    			var svelte_virtual_list_row_nodes = children(svelte_virtual_list_row);
    			if (default_slot_or_fallback) default_slot_or_fallback.l(svelte_virtual_list_row_nodes);
    			t = claim_space(svelte_virtual_list_row_nodes);
    			svelte_virtual_list_row_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			set_custom_element_data(svelte_virtual_list_row, "class", "svelte-dnk8nr");
    			add_location(svelte_virtual_list_row, file$b, 148, 6, 4185);
    			this.first = svelte_virtual_list_row;
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, svelte_virtual_list_row, anchor);

    			if (default_slot_or_fallback) {
    				default_slot_or_fallback.m(svelte_virtual_list_row, null);
    			}

    			append_dev(svelte_virtual_list_row, t);
    			current = true;
    		},
    		p: function update(ctx, dirty) {
    			if (default_slot) {
    				if (default_slot.p && dirty & /*$$scope, visible*/ 2097168) {
    					update_slot(default_slot, default_slot_template, ctx, /*$$scope*/ ctx[21], dirty, get_default_slot_changes$1, get_default_slot_context$1);
    				}
    			}
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(default_slot_or_fallback, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(default_slot_or_fallback, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(svelte_virtual_list_row);
    			if (default_slot_or_fallback) default_slot_or_fallback.d(detaching);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_each_block$1.name,
    		type: "each",
    		source: "(148:4) {#each visible as row (row.index)}",
    		ctx
    	});

    	return block;
    }

    function create_fragment$f(ctx) {
    	let svelte_virtual_list_viewport;
    	let svelte_virtual_list_contents;
    	let each_blocks = [];
    	let each_1_lookup = new Map();
    	let svelte_virtual_list_viewport_resize_listener;
    	let current;
    	let mounted;
    	let dispose;
    	let each_value = /*visible*/ ctx[4];
    	validate_each_argument(each_value);
    	const get_key = ctx => /*row*/ ctx[26].index;
    	validate_each_keys(ctx, each_value, get_each_context$1, get_key);

    	for (let i = 0; i < each_value.length; i += 1) {
    		let child_ctx = get_each_context$1(ctx, each_value, i);
    		let key = get_key(child_ctx);
    		each_1_lookup.set(key, each_blocks[i] = create_each_block$1(key, child_ctx));
    	}

    	const block = {
    		c: function create() {
    			svelte_virtual_list_viewport = element("svelte-virtual-list-viewport");
    			svelte_virtual_list_contents = element("svelte-virtual-list-contents");

    			for (let i = 0; i < each_blocks.length; i += 1) {
    				each_blocks[i].c();
    			}

    			this.h();
    		},
    		l: function claim(nodes) {
    			svelte_virtual_list_viewport = claim_element(nodes, "SVELTE-VIRTUAL-LIST-VIEWPORT", { style: true, class: true });
    			var svelte_virtual_list_viewport_nodes = children(svelte_virtual_list_viewport);
    			svelte_virtual_list_contents = claim_element(svelte_virtual_list_viewport_nodes, "SVELTE-VIRTUAL-LIST-CONTENTS", { style: true, class: true });
    			var svelte_virtual_list_contents_nodes = children(svelte_virtual_list_contents);

    			for (let i = 0; i < each_blocks.length; i += 1) {
    				each_blocks[i].l(svelte_virtual_list_contents_nodes);
    			}

    			svelte_virtual_list_contents_nodes.forEach(detach_dev);
    			svelte_virtual_list_viewport_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			set_style(svelte_virtual_list_contents, "padding-top", /*top*/ ctx[5] + "px");
    			set_style(svelte_virtual_list_contents, "padding-bottom", /*bottom*/ ctx[6] + "px");
    			set_custom_element_data(svelte_virtual_list_contents, "class", "svelte-dnk8nr");
    			add_location(svelte_virtual_list_contents, file$b, 144, 2, 4016);
    			set_style(svelte_virtual_list_viewport, "height", /*height*/ ctx[0]);
    			set_custom_element_data(svelte_virtual_list_viewport, "class", "svelte-dnk8nr");
    			add_render_callback(() => /*svelte_virtual_list_viewport_elementresize_handler*/ ctx[25].call(svelte_virtual_list_viewport));
    			add_location(svelte_virtual_list_viewport, file$b, 139, 0, 3855);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, svelte_virtual_list_viewport, anchor);
    			append_dev(svelte_virtual_list_viewport, svelte_virtual_list_contents);

    			for (let i = 0; i < each_blocks.length; i += 1) {
    				each_blocks[i].m(svelte_virtual_list_contents, null);
    			}

    			/*svelte_virtual_list_contents_binding*/ ctx[23](svelte_virtual_list_contents);
    			/*svelte_virtual_list_viewport_binding*/ ctx[24](svelte_virtual_list_viewport);
    			svelte_virtual_list_viewport_resize_listener = add_resize_listener(svelte_virtual_list_viewport, /*svelte_virtual_list_viewport_elementresize_handler*/ ctx[25].bind(svelte_virtual_list_viewport));
    			current = true;

    			if (!mounted) {
    				dispose = listen_dev(svelte_virtual_list_viewport, "scroll", /*handle_scroll*/ ctx[7], false, false, false);
    				mounted = true;
    			}
    		},
    		p: function update(ctx, [dirty]) {
    			if (dirty & /*$$scope, visible*/ 2097168) {
    				const each_value = /*visible*/ ctx[4];
    				validate_each_argument(each_value);
    				group_outros();
    				validate_each_keys(ctx, each_value, get_each_context$1, get_key);
    				each_blocks = update_keyed_each(each_blocks, dirty, get_key, 1, ctx, each_value, each_1_lookup, svelte_virtual_list_contents, outro_and_destroy_block, create_each_block$1, null, get_each_context$1);
    				check_outros();
    			}

    			if (!current || dirty & /*top*/ 32) {
    				set_style(svelte_virtual_list_contents, "padding-top", /*top*/ ctx[5] + "px");
    			}

    			if (!current || dirty & /*bottom*/ 64) {
    				set_style(svelte_virtual_list_contents, "padding-bottom", /*bottom*/ ctx[6] + "px");
    			}

    			if (!current || dirty & /*height*/ 1) {
    				set_style(svelte_virtual_list_viewport, "height", /*height*/ ctx[0]);
    			}
    		},
    		i: function intro(local) {
    			if (current) return;

    			for (let i = 0; i < each_value.length; i += 1) {
    				transition_in(each_blocks[i]);
    			}

    			current = true;
    		},
    		o: function outro(local) {
    			for (let i = 0; i < each_blocks.length; i += 1) {
    				transition_out(each_blocks[i]);
    			}

    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(svelte_virtual_list_viewport);

    			for (let i = 0; i < each_blocks.length; i += 1) {
    				each_blocks[i].d();
    			}

    			/*svelte_virtual_list_contents_binding*/ ctx[23](null);
    			/*svelte_virtual_list_viewport_binding*/ ctx[24](null);
    			svelte_virtual_list_viewport_resize_listener();
    			mounted = false;
    			dispose();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$f.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$f($$self, $$props, $$invalidate) {
    	let { items } = $$props;
    	let { height = "100%" } = $$props;
    	let { itemHeight = undefined } = $$props;
    	let foo;
    	let { start = 0 } = $$props;
    	let { end = 0 } = $$props;

    	// local state
    	let height_map = [];

    	let rows;
    	let viewport;
    	let contents;
    	let viewport_height = 0;
    	let visible;
    	let mounted;
    	let top = 0;
    	let bottom = 0;
    	let average_height;
    	let itemLength;
    	let oldItemsLength = items.length;

    	async function refreshItems() {
    		let itemsLength = items.length;
    		rows = contents.getElementsByTagName("svelte-virtual-list-row");
    		$$invalidate(5, top = 0);
    		$$invalidate(6, bottom = 0);
    		height_map = [];

    		if (itemsLength == 0) {
    			$$invalidate(8, start = 0);
    			$$invalidate(9, end = 0);
    			return;
    		}

    		if (start > items.length - 1) {
    			$$invalidate(8, start = items.length - 1);
    			$$invalidate(9, end = items.length - 1);
    		}

    		refresh();
    		handle_scroll();
    	}

    	async function refresh() {
    		const { scrollTop } = viewport;

    		// if items has changed, we have to check to see if start and end are still in range
    		await tick(); // wait until the DOM is up to date

    		let content_height = top - scrollTop;
    		let i = start;

    		while (content_height < viewport_height && i < items.length) {
    			let row = rows[i - start];

    			if (!row) {
    				$$invalidate(9, end = i + 1);
    				await tick(); // render the newly visible row
    				row = rows[i - start];
    			}

    			const row_height = height_map[i] = itemHeight || row && row.offsetHeight;
    			content_height += row_height;
    			i += 1;
    		}

    		$$invalidate(9, end = i);
    		const remaining = items.length - end;
    		average_height = (top + content_height) / end;
    		$$invalidate(6, bottom = remaining * average_height);
    		height_map.length = items.length;
    	}

    	async function handle_scroll() {
    		const { scrollTop } = viewport;
    		const old_start = start;

    		for (let v = 0; v < rows.length; v += 1) {
    			height_map[start + v] = itemHeight || rows[v].offsetHeight;
    		}

    		let i = 0;
    		let y = 0;

    		while (i < items.length) {
    			const row_height = height_map[i] || average_height;

    			if (y + row_height > scrollTop) {
    				$$invalidate(8, start = i);
    				$$invalidate(5, top = y);
    				break;
    			}

    			y += row_height;
    			i += 1;
    		}

    		while (i < items.length) {
    			y += height_map[i] || average_height;
    			i += 1;
    			if (y > scrollTop + viewport_height) break;
    		}

    		$$invalidate(9, end = i);
    		const remaining = items.length - end;
    		average_height = y / end;
    		while (i < items.length) height_map[i++] = average_height;
    		$$invalidate(6, bottom = remaining * average_height);

    		// prevent jumping if we scrolled up into unknown territory
    		if (start < old_start) {
    			await tick();
    			let expected_height = 0;
    			let actual_height = 0;

    			for (let i = start; i < old_start; i += 1) {
    				if (rows[i - start]) {
    					expected_height += height_map[i];
    					actual_height += itemHeight || rows[i - start].offsetHeight;
    				}
    			}

    			const d = actual_height - expected_height;
    			viewport.scrollTo(0, scrollTop + d);
    		}
    	} // TODO if we overestimated the space these
    	// rows would occupy we may need to add some

    	// more. maybe we can just call handle_scroll again?
    	// trigger initial refresh
    	onMount(() => {
    		rows = contents.getElementsByTagName("svelte-virtual-list-row");
    		$$invalidate(14, mounted = true);
    	});

    	const writable_props = ["items", "height", "itemHeight", "start", "end"];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console.warn(`<VirtualList> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("VirtualList", $$slots, ['default']);

    	function svelte_virtual_list_contents_binding($$value) {
    		binding_callbacks[$$value ? "unshift" : "push"](() => {
    			$$invalidate(2, contents = $$value);
    		});
    	}

    	function svelte_virtual_list_viewport_binding($$value) {
    		binding_callbacks[$$value ? "unshift" : "push"](() => {
    			$$invalidate(1, viewport = $$value);
    		});
    	}

    	function svelte_virtual_list_viewport_elementresize_handler() {
    		viewport_height = this.offsetHeight;
    		$$invalidate(3, viewport_height);
    	}

    	$$self.$set = $$props => {
    		if ("items" in $$props) $$invalidate(10, items = $$props.items);
    		if ("height" in $$props) $$invalidate(0, height = $$props.height);
    		if ("itemHeight" in $$props) $$invalidate(11, itemHeight = $$props.itemHeight);
    		if ("start" in $$props) $$invalidate(8, start = $$props.start);
    		if ("end" in $$props) $$invalidate(9, end = $$props.end);
    		if ("$$scope" in $$props) $$invalidate(21, $$scope = $$props.$$scope);
    	};

    	$$self.$capture_state = () => ({
    		onMount,
    		tick,
    		items,
    		height,
    		itemHeight,
    		foo,
    		start,
    		end,
    		height_map,
    		rows,
    		viewport,
    		contents,
    		viewport_height,
    		visible,
    		mounted,
    		top,
    		bottom,
    		average_height,
    		itemLength,
    		oldItemsLength,
    		refreshItems,
    		refresh,
    		handle_scroll
    	});

    	$$self.$inject_state = $$props => {
    		if ("items" in $$props) $$invalidate(10, items = $$props.items);
    		if ("height" in $$props) $$invalidate(0, height = $$props.height);
    		if ("itemHeight" in $$props) $$invalidate(11, itemHeight = $$props.itemHeight);
    		if ("foo" in $$props) foo = $$props.foo;
    		if ("start" in $$props) $$invalidate(8, start = $$props.start);
    		if ("end" in $$props) $$invalidate(9, end = $$props.end);
    		if ("height_map" in $$props) height_map = $$props.height_map;
    		if ("rows" in $$props) rows = $$props.rows;
    		if ("viewport" in $$props) $$invalidate(1, viewport = $$props.viewport);
    		if ("contents" in $$props) $$invalidate(2, contents = $$props.contents);
    		if ("viewport_height" in $$props) $$invalidate(3, viewport_height = $$props.viewport_height);
    		if ("visible" in $$props) $$invalidate(4, visible = $$props.visible);
    		if ("mounted" in $$props) $$invalidate(14, mounted = $$props.mounted);
    		if ("top" in $$props) $$invalidate(5, top = $$props.top);
    		if ("bottom" in $$props) $$invalidate(6, bottom = $$props.bottom);
    		if ("average_height" in $$props) average_height = $$props.average_height;
    		if ("itemLength" in $$props) itemLength = $$props.itemLength;
    		if ("oldItemsLength" in $$props) oldItemsLength = $$props.oldItemsLength;
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	$$self.$$.update = () => {
    		if ($$self.$$.dirty & /*items, start, end*/ 1792) {
    			 $$invalidate(4, visible = items.slice(start, end).map((data, i) => {
    				return { index: i + start, data };
    			}));
    		}

    		if ($$self.$$.dirty & /*mounted, viewport_height, itemHeight*/ 18440) {
    			// whenever `items` changes, invalidate the current heightmap
    			 if (mounted && (viewport_height || true) && (itemHeight || true)) refresh();
    		}

    		if ($$self.$$.dirty & /*mounted, items*/ 17408) {
    			 if (mounted && items) refreshItems();
    		}

    		if ($$self.$$.dirty & /*items*/ 1024) {
    			 itemLength = items.length;
    		}
    	};

    	return [
    		height,
    		viewport,
    		contents,
    		viewport_height,
    		visible,
    		top,
    		bottom,
    		handle_scroll,
    		start,
    		end,
    		items,
    		itemHeight,
    		height_map,
    		rows,
    		mounted,
    		average_height,
    		itemLength,
    		foo,
    		oldItemsLength,
    		refreshItems,
    		refresh,
    		$$scope,
    		$$slots,
    		svelte_virtual_list_contents_binding,
    		svelte_virtual_list_viewport_binding,
    		svelte_virtual_list_viewport_elementresize_handler
    	];
    }

    class VirtualList extends SvelteComponentDev {
    	constructor(options) {
    		super(options);

    		init(this, options, instance$f, create_fragment$f, safe_not_equal, {
    			items: 10,
    			height: 0,
    			itemHeight: 11,
    			start: 8,
    			end: 9
    		});

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "VirtualList",
    			options,
    			id: create_fragment$f.name
    		});

    		const { ctx } = this.$$;
    		const props = options.props || {};

    		if (/*items*/ ctx[10] === undefined && !("items" in props)) {
    			console.warn("<VirtualList> was created without expected prop 'items'");
    		}
    	}

    	get items() {
    		throw new Error("<VirtualList>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set items(value) {
    		throw new Error("<VirtualList>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get height() {
    		throw new Error("<VirtualList>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set height(value) {
    		throw new Error("<VirtualList>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get itemHeight() {
    		throw new Error("<VirtualList>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set itemHeight(value) {
    		throw new Error("<VirtualList>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get start() {
    		throw new Error("<VirtualList>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set start(value) {
    		throw new Error("<VirtualList>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get end() {
    		throw new Error("<VirtualList>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set end(value) {
    		throw new Error("<VirtualList>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}
    }

    /** Dispatch event on click outside of node */
    function clickOutside(node) {
      const handleClick = (event) => {
        if (node && !node.contains(event.target) && !event.defaultPrevented) {
          node.dispatchEvent(new CustomEvent("click_outside", node));
        }
      };

      document.addEventListener("click", handleClick, true);

      return {
        destroy() {
          document.removeEventListener("click", handleClick, true);
        },
      };
    }

    function getBoundingClientRect(element) {
      var rect = element.getBoundingClientRect();
      return {
        width: rect.width,
        height: rect.height,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        left: rect.left,
        x: rect.left,
        y: rect.top
      };
    }

    /*:: import type { Window } from '../types'; */

    /*:: declare function getWindow(node: Node | Window): Window; */
    function getWindow(node) {
      if (node.toString() !== '[object Window]') {
        var ownerDocument = node.ownerDocument;
        return ownerDocument ? ownerDocument.defaultView : window;
      }

      return node;
    }

    function getWindowScroll(node) {
      var win = getWindow(node);
      var scrollLeft = win.pageXOffset;
      var scrollTop = win.pageYOffset;
      return {
        scrollLeft: scrollLeft,
        scrollTop: scrollTop
      };
    }

    /*:: declare function isElement(node: mixed): boolean %checks(node instanceof
      Element); */

    function isElement(node) {
      var OwnElement = getWindow(node).Element;
      return node instanceof OwnElement || node instanceof Element;
    }
    /*:: declare function isHTMLElement(node: mixed): boolean %checks(node instanceof
      HTMLElement); */


    function isHTMLElement(node) {
      var OwnElement = getWindow(node).HTMLElement;
      return node instanceof OwnElement || node instanceof HTMLElement;
    }

    function getHTMLElementScroll(element) {
      return {
        scrollLeft: element.scrollLeft,
        scrollTop: element.scrollTop
      };
    }

    function getNodeScroll(node) {
      if (node === getWindow(node) || !isHTMLElement(node)) {
        return getWindowScroll(node);
      } else {
        return getHTMLElementScroll(node);
      }
    }

    function getNodeName(element) {
      return element ? (element.nodeName || '').toLowerCase() : null;
    }

    function getDocumentElement(element) {
      // $FlowFixMe: assume body is always available
      return (isElement(element) ? element.ownerDocument : element.document).documentElement;
    }

    function getWindowScrollBarX(element) {
      // If <html> has a CSS width greater than the viewport, then this will be
      // incorrect for RTL.
      // Popper 1 is broken in this case and never had a bug report so let's assume
      // it's not an issue. I don't think anyone ever specifies width on <html>
      // anyway.
      // Browsers where the left scrollbar doesn't cause an issue report `0` for
      // this (e.g. Edge 2019, IE11, Safari)
      return getBoundingClientRect(getDocumentElement(element)).left + getWindowScroll(element).scrollLeft;
    }

    function getComputedStyle$1(element) {
      return getWindow(element).getComputedStyle(element);
    }

    function isScrollParent(element) {
      // Firefox wants us to check `-x` and `-y` variations as well
      var _getComputedStyle = getComputedStyle$1(element),
          overflow = _getComputedStyle.overflow,
          overflowX = _getComputedStyle.overflowX,
          overflowY = _getComputedStyle.overflowY;

      return /auto|scroll|overlay|hidden/.test(overflow + overflowY + overflowX);
    }

    // Composite means it takes into account transforms as well as layout.

    function getCompositeRect(elementOrVirtualElement, offsetParent, isFixed) {
      if (isFixed === void 0) {
        isFixed = false;
      }

      var documentElement = getDocumentElement(offsetParent);
      var rect = getBoundingClientRect(elementOrVirtualElement);
      var isOffsetParentAnElement = isHTMLElement(offsetParent);
      var scroll = {
        scrollLeft: 0,
        scrollTop: 0
      };
      var offsets = {
        x: 0,
        y: 0
      };

      if (isOffsetParentAnElement || !isOffsetParentAnElement && !isFixed) {
        if (getNodeName(offsetParent) !== 'body' || // https://github.com/popperjs/popper-core/issues/1078
        isScrollParent(documentElement)) {
          scroll = getNodeScroll(offsetParent);
        }

        if (isHTMLElement(offsetParent)) {
          offsets = getBoundingClientRect(offsetParent);
          offsets.x += offsetParent.clientLeft;
          offsets.y += offsetParent.clientTop;
        } else if (documentElement) {
          offsets.x = getWindowScrollBarX(documentElement);
        }
      }

      return {
        x: rect.left + scroll.scrollLeft - offsets.x,
        y: rect.top + scroll.scrollTop - offsets.y,
        width: rect.width,
        height: rect.height
      };
    }

    // Returns the layout rect of an element relative to its offsetParent. Layout
    // means it doesn't take into account transforms.
    function getLayoutRect(element) {
      return {
        x: element.offsetLeft,
        y: element.offsetTop,
        width: element.offsetWidth,
        height: element.offsetHeight
      };
    }

    function getParentNode(element) {
      if (getNodeName(element) === 'html') {
        return element;
      }

      return (// $FlowFixMe: this is a quicker (but less type safe) way to save quite some bytes from the bundle
        element.assignedSlot || // step into the shadow DOM of the parent of a slotted node
        element.parentNode || // DOM Element detected
        // $FlowFixMe: need a better way to handle this...
        element.host || // ShadowRoot detected
        // $FlowFixMe: HTMLElement is a Node
        getDocumentElement(element) // fallback

      );
    }

    function getScrollParent(node) {
      if (['html', 'body', '#document'].indexOf(getNodeName(node)) >= 0) {
        // $FlowFixMe: assume body is always available
        return node.ownerDocument.body;
      }

      if (isHTMLElement(node) && isScrollParent(node)) {
        return node;
      }

      return getScrollParent(getParentNode(node));
    }

    /*
    given a DOM element, return the list of all scroll parents, up the list of ancesors
    until we get to the top window object. This list is what we attach scroll listeners
    to, because if any of these parent elements scroll, we'll need to re-calculate the 
    reference element's position.
    */

    function listScrollParents(element, list) {
      if (list === void 0) {
        list = [];
      }

      var scrollParent = getScrollParent(element);
      var isBody = getNodeName(scrollParent) === 'body';
      var win = getWindow(scrollParent);
      var target = isBody ? [win].concat(win.visualViewport || [], isScrollParent(scrollParent) ? scrollParent : []) : scrollParent;
      var updatedList = list.concat(target);
      return isBody ? updatedList : // $FlowFixMe: isBody tells us target will be an HTMLElement here
      updatedList.concat(listScrollParents(getParentNode(target)));
    }

    function isTableElement(element) {
      return ['table', 'td', 'th'].indexOf(getNodeName(element)) >= 0;
    }

    function getTrueOffsetParent(element) {
      if (!isHTMLElement(element) || // https://github.com/popperjs/popper-core/issues/837
      getComputedStyle$1(element).position === 'fixed') {
        return null;
      }

      return element.offsetParent;
    } // `.offsetParent` reports `null` for fixed elements, while absolute elements
    // return the containing block


    function getContainingBlock(element) {
      var currentNode = getParentNode(element);

      while (isHTMLElement(currentNode) && ['html', 'body'].indexOf(getNodeName(currentNode)) < 0) {
        var css = getComputedStyle$1(currentNode); // This is non-exhaustive but covers the most common CSS properties that
        // create a containing block.

        if (css.transform !== 'none' || css.perspective !== 'none' || css.willChange !== 'auto') {
          return currentNode;
        } else {
          currentNode = currentNode.parentNode;
        }
      }

      return null;
    } // Gets the closest ancestor positioned element. Handles some edge cases,
    // such as table ancestors and cross browser bugs.


    function getOffsetParent(element) {
      var window = getWindow(element);
      var offsetParent = getTrueOffsetParent(element);

      while (offsetParent && isTableElement(offsetParent) && getComputedStyle$1(offsetParent).position === 'static') {
        offsetParent = getTrueOffsetParent(offsetParent);
      }

      if (offsetParent && getNodeName(offsetParent) === 'body' && getComputedStyle$1(offsetParent).position === 'static') {
        return window;
      }

      return offsetParent || getContainingBlock(element) || window;
    }

    var top = 'top';
    var bottom = 'bottom';
    var right = 'right';
    var left = 'left';
    var auto = 'auto';
    var basePlacements = [top, bottom, right, left];
    var start = 'start';
    var end = 'end';
    var clippingParents = 'clippingParents';
    var viewport = 'viewport';
    var popper = 'popper';
    var reference = 'reference';
    var variationPlacements = /*#__PURE__*/basePlacements.reduce(function (acc, placement) {
      return acc.concat([placement + "-" + start, placement + "-" + end]);
    }, []);
    var placements = /*#__PURE__*/[].concat(basePlacements, [auto]).reduce(function (acc, placement) {
      return acc.concat([placement, placement + "-" + start, placement + "-" + end]);
    }, []); // modifiers that need to read the DOM

    var beforeRead = 'beforeRead';
    var read = 'read';
    var afterRead = 'afterRead'; // pure-logic modifiers

    var beforeMain = 'beforeMain';
    var main = 'main';
    var afterMain = 'afterMain'; // modifier with the purpose to write to the DOM (or write into a framework state)

    var beforeWrite = 'beforeWrite';
    var write = 'write';
    var afterWrite = 'afterWrite';
    var modifierPhases = [beforeRead, read, afterRead, beforeMain, main, afterMain, beforeWrite, write, afterWrite];

    function order(modifiers) {
      var map = new Map();
      var visited = new Set();
      var result = [];
      modifiers.forEach(function (modifier) {
        map.set(modifier.name, modifier);
      }); // On visiting object, check for its dependencies and visit them recursively

      function sort(modifier) {
        visited.add(modifier.name);
        var requires = [].concat(modifier.requires || [], modifier.requiresIfExists || []);
        requires.forEach(function (dep) {
          if (!visited.has(dep)) {
            var depModifier = map.get(dep);

            if (depModifier) {
              sort(depModifier);
            }
          }
        });
        result.push(modifier);
      }

      modifiers.forEach(function (modifier) {
        if (!visited.has(modifier.name)) {
          // check for visited object
          sort(modifier);
        }
      });
      return result;
    }

    function orderModifiers(modifiers) {
      // order based on dependencies
      var orderedModifiers = order(modifiers); // order based on phase

      return modifierPhases.reduce(function (acc, phase) {
        return acc.concat(orderedModifiers.filter(function (modifier) {
          return modifier.phase === phase;
        }));
      }, []);
    }

    function debounce$1(fn) {
      var pending;
      return function () {
        if (!pending) {
          pending = new Promise(function (resolve) {
            Promise.resolve().then(function () {
              pending = undefined;
              resolve(fn());
            });
          });
        }

        return pending;
      };
    }

    function format(str) {
      for (var _len = arguments.length, args = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
        args[_key - 1] = arguments[_key];
      }

      return [].concat(args).reduce(function (p, c) {
        return p.replace(/%s/, c);
      }, str);
    }

    var INVALID_MODIFIER_ERROR = 'Popper: modifier "%s" provided an invalid %s property, expected %s but got %s';
    var MISSING_DEPENDENCY_ERROR = 'Popper: modifier "%s" requires "%s", but "%s" modifier is not available';
    var VALID_PROPERTIES = ['name', 'enabled', 'phase', 'fn', 'effect', 'requires', 'options'];
    function validateModifiers(modifiers) {
      modifiers.forEach(function (modifier) {
        Object.keys(modifier).forEach(function (key) {
          switch (key) {
            case 'name':
              if (typeof modifier.name !== 'string') {
                console.error(format(INVALID_MODIFIER_ERROR, String(modifier.name), '"name"', '"string"', "\"" + String(modifier.name) + "\""));
              }

              break;

            case 'enabled':
              if (typeof modifier.enabled !== 'boolean') {
                console.error(format(INVALID_MODIFIER_ERROR, modifier.name, '"enabled"', '"boolean"', "\"" + String(modifier.enabled) + "\""));
              }

            case 'phase':
              if (modifierPhases.indexOf(modifier.phase) < 0) {
                console.error(format(INVALID_MODIFIER_ERROR, modifier.name, '"phase"', "either " + modifierPhases.join(', '), "\"" + String(modifier.phase) + "\""));
              }

              break;

            case 'fn':
              if (typeof modifier.fn !== 'function') {
                console.error(format(INVALID_MODIFIER_ERROR, modifier.name, '"fn"', '"function"', "\"" + String(modifier.fn) + "\""));
              }

              break;

            case 'effect':
              if (typeof modifier.effect !== 'function') {
                console.error(format(INVALID_MODIFIER_ERROR, modifier.name, '"effect"', '"function"', "\"" + String(modifier.fn) + "\""));
              }

              break;

            case 'requires':
              if (!Array.isArray(modifier.requires)) {
                console.error(format(INVALID_MODIFIER_ERROR, modifier.name, '"requires"', '"array"', "\"" + String(modifier.requires) + "\""));
              }

              break;

            case 'requiresIfExists':
              if (!Array.isArray(modifier.requiresIfExists)) {
                console.error(format(INVALID_MODIFIER_ERROR, modifier.name, '"requiresIfExists"', '"array"', "\"" + String(modifier.requiresIfExists) + "\""));
              }

              break;

            case 'options':
            case 'data':
              break;

            default:
              console.error("PopperJS: an invalid property has been provided to the \"" + modifier.name + "\" modifier, valid properties are " + VALID_PROPERTIES.map(function (s) {
                return "\"" + s + "\"";
              }).join(', ') + "; but \"" + key + "\" was provided.");
          }

          modifier.requires && modifier.requires.forEach(function (requirement) {
            if (modifiers.find(function (mod) {
              return mod.name === requirement;
            }) == null) {
              console.error(format(MISSING_DEPENDENCY_ERROR, String(modifier.name), requirement, requirement));
            }
          });
        });
      });
    }

    function uniqueBy(arr, fn) {
      var identifiers = new Set();
      return arr.filter(function (item) {
        var identifier = fn(item);

        if (!identifiers.has(identifier)) {
          identifiers.add(identifier);
          return true;
        }
      });
    }

    function getBasePlacement(placement) {
      return placement.split('-')[0];
    }

    function mergeByName(modifiers) {
      var merged = modifiers.reduce(function (merged, current) {
        var existing = merged[current.name];
        merged[current.name] = existing ? Object.assign(Object.assign(Object.assign({}, existing), current), {}, {
          options: Object.assign(Object.assign({}, existing.options), current.options),
          data: Object.assign(Object.assign({}, existing.data), current.data)
        }) : current;
        return merged;
      }, {}); // IE11 does not support Object.values

      return Object.keys(merged).map(function (key) {
        return merged[key];
      });
    }

    var INVALID_ELEMENT_ERROR = 'Popper: Invalid reference or popper argument provided. They must be either a DOM element or virtual element.';
    var INFINITE_LOOP_ERROR = 'Popper: An infinite loop in the modifiers cycle has been detected! The cycle has been interrupted to prevent a browser crash.';
    var DEFAULT_OPTIONS = {
      placement: 'bottom',
      modifiers: [],
      strategy: 'absolute'
    };

    function areValidElements() {
      for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
        args[_key] = arguments[_key];
      }

      return !args.some(function (element) {
        return !(element && typeof element.getBoundingClientRect === 'function');
      });
    }

    function popperGenerator(generatorOptions) {
      if (generatorOptions === void 0) {
        generatorOptions = {};
      }

      var _generatorOptions = generatorOptions,
          _generatorOptions$def = _generatorOptions.defaultModifiers,
          defaultModifiers = _generatorOptions$def === void 0 ? [] : _generatorOptions$def,
          _generatorOptions$def2 = _generatorOptions.defaultOptions,
          defaultOptions = _generatorOptions$def2 === void 0 ? DEFAULT_OPTIONS : _generatorOptions$def2;
      return function createPopper(reference, popper, options) {
        if (options === void 0) {
          options = defaultOptions;
        }

        var state = {
          placement: 'bottom',
          orderedModifiers: [],
          options: Object.assign(Object.assign({}, DEFAULT_OPTIONS), defaultOptions),
          modifiersData: {},
          elements: {
            reference: reference,
            popper: popper
          },
          attributes: {},
          styles: {}
        };
        var effectCleanupFns = [];
        var isDestroyed = false;
        var instance = {
          state: state,
          setOptions: function setOptions(options) {
            cleanupModifierEffects();
            state.options = Object.assign(Object.assign(Object.assign({}, defaultOptions), state.options), options);
            state.scrollParents = {
              reference: isElement(reference) ? listScrollParents(reference) : reference.contextElement ? listScrollParents(reference.contextElement) : [],
              popper: listScrollParents(popper)
            }; // Orders the modifiers based on their dependencies and `phase`
            // properties

            var orderedModifiers = orderModifiers(mergeByName([].concat(defaultModifiers, state.options.modifiers))); // Strip out disabled modifiers

            state.orderedModifiers = orderedModifiers.filter(function (m) {
              return m.enabled;
            }); // Validate the provided modifiers so that the consumer will get warned
            // if one of the modifiers is invalid for any reason

            {
              var modifiers = uniqueBy([].concat(orderedModifiers, state.options.modifiers), function (_ref) {
                var name = _ref.name;
                return name;
              });
              validateModifiers(modifiers);

              if (getBasePlacement(state.options.placement) === auto) {
                var flipModifier = state.orderedModifiers.find(function (_ref2) {
                  var name = _ref2.name;
                  return name === 'flip';
                });

                if (!flipModifier) {
                  console.error(['Popper: "auto" placements require the "flip" modifier be', 'present and enabled to work.'].join(' '));
                }
              }

              var _getComputedStyle = getComputedStyle$1(popper),
                  marginTop = _getComputedStyle.marginTop,
                  marginRight = _getComputedStyle.marginRight,
                  marginBottom = _getComputedStyle.marginBottom,
                  marginLeft = _getComputedStyle.marginLeft; // We no longer take into account `margins` on the popper, and it can
              // cause bugs with positioning, so we'll warn the consumer


              if ([marginTop, marginRight, marginBottom, marginLeft].some(function (margin) {
                return parseFloat(margin);
              })) {
                console.warn(['Popper: CSS "margin" styles cannot be used to apply padding', 'between the popper and its reference element or boundary.', 'To replicate margin, use the `offset` modifier, as well as', 'the `padding` option in the `preventOverflow` and `flip`', 'modifiers.'].join(' '));
              }
            }

            runModifierEffects();
            return instance.update();
          },
          // Sync update – it will always be executed, even if not necessary. This
          // is useful for low frequency updates where sync behavior simplifies the
          // logic.
          // For high frequency updates (e.g. `resize` and `scroll` events), always
          // prefer the async Popper#update method
          forceUpdate: function forceUpdate() {
            if (isDestroyed) {
              return;
            }

            var _state$elements = state.elements,
                reference = _state$elements.reference,
                popper = _state$elements.popper; // Don't proceed if `reference` or `popper` are not valid elements
            // anymore

            if (!areValidElements(reference, popper)) {
              {
                console.error(INVALID_ELEMENT_ERROR);
              }

              return;
            } // Store the reference and popper rects to be read by modifiers


            state.rects = {
              reference: getCompositeRect(reference, getOffsetParent(popper), state.options.strategy === 'fixed'),
              popper: getLayoutRect(popper)
            }; // Modifiers have the ability to reset the current update cycle. The
            // most common use case for this is the `flip` modifier changing the
            // placement, which then needs to re-run all the modifiers, because the
            // logic was previously ran for the previous placement and is therefore
            // stale/incorrect

            state.reset = false;
            state.placement = state.options.placement; // On each update cycle, the `modifiersData` property for each modifier
            // is filled with the initial data specified by the modifier. This means
            // it doesn't persist and is fresh on each update.
            // To ensure persistent data, use `${name}#persistent`

            state.orderedModifiers.forEach(function (modifier) {
              return state.modifiersData[modifier.name] = Object.assign({}, modifier.data);
            });
            var __debug_loops__ = 0;

            for (var index = 0; index < state.orderedModifiers.length; index++) {
              {
                __debug_loops__ += 1;

                if (__debug_loops__ > 100) {
                  console.error(INFINITE_LOOP_ERROR);
                  break;
                }
              }

              if (state.reset === true) {
                state.reset = false;
                index = -1;
                continue;
              }

              var _state$orderedModifie = state.orderedModifiers[index],
                  fn = _state$orderedModifie.fn,
                  _state$orderedModifie2 = _state$orderedModifie.options,
                  _options = _state$orderedModifie2 === void 0 ? {} : _state$orderedModifie2,
                  name = _state$orderedModifie.name;

              if (typeof fn === 'function') {
                state = fn({
                  state: state,
                  options: _options,
                  name: name,
                  instance: instance
                }) || state;
              }
            }
          },
          // Async and optimistically optimized update – it will not be executed if
          // not necessary (debounced to run at most once-per-tick)
          update: debounce$1(function () {
            return new Promise(function (resolve) {
              instance.forceUpdate();
              resolve(state);
            });
          }),
          destroy: function destroy() {
            cleanupModifierEffects();
            isDestroyed = true;
          }
        };

        if (!areValidElements(reference, popper)) {
          {
            console.error(INVALID_ELEMENT_ERROR);
          }

          return instance;
        }

        instance.setOptions(options).then(function (state) {
          if (!isDestroyed && options.onFirstUpdate) {
            options.onFirstUpdate(state);
          }
        }); // Modifiers have the ability to execute arbitrary code before the first
        // update cycle runs. They will be executed in the same order as the update
        // cycle. This is useful when a modifier adds some persistent data that
        // other modifiers need to use, but the modifier is run after the dependent
        // one.

        function runModifierEffects() {
          state.orderedModifiers.forEach(function (_ref3) {
            var name = _ref3.name,
                _ref3$options = _ref3.options,
                options = _ref3$options === void 0 ? {} : _ref3$options,
                effect = _ref3.effect;

            if (typeof effect === 'function') {
              var cleanupFn = effect({
                state: state,
                name: name,
                instance: instance,
                options: options
              });

              var noopFn = function noopFn() {};

              effectCleanupFns.push(cleanupFn || noopFn);
            }
          });
        }

        function cleanupModifierEffects() {
          effectCleanupFns.forEach(function (fn) {
            return fn();
          });
          effectCleanupFns = [];
        }

        return instance;
      };
    }

    var passive = {
      passive: true
    };

    function effect(_ref) {
      var state = _ref.state,
          instance = _ref.instance,
          options = _ref.options;
      var _options$scroll = options.scroll,
          scroll = _options$scroll === void 0 ? true : _options$scroll,
          _options$resize = options.resize,
          resize = _options$resize === void 0 ? true : _options$resize;
      var window = getWindow(state.elements.popper);
      var scrollParents = [].concat(state.scrollParents.reference, state.scrollParents.popper);

      if (scroll) {
        scrollParents.forEach(function (scrollParent) {
          scrollParent.addEventListener('scroll', instance.update, passive);
        });
      }

      if (resize) {
        window.addEventListener('resize', instance.update, passive);
      }

      return function () {
        if (scroll) {
          scrollParents.forEach(function (scrollParent) {
            scrollParent.removeEventListener('scroll', instance.update, passive);
          });
        }

        if (resize) {
          window.removeEventListener('resize', instance.update, passive);
        }
      };
    } // eslint-disable-next-line import/no-unused-modules


    var eventListeners = {
      name: 'eventListeners',
      enabled: true,
      phase: 'write',
      fn: function fn() {},
      effect: effect,
      data: {}
    };

    function getVariation(placement) {
      return placement.split('-')[1];
    }

    function getMainAxisFromPlacement(placement) {
      return ['top', 'bottom'].indexOf(placement) >= 0 ? 'x' : 'y';
    }

    function computeOffsets(_ref) {
      var reference = _ref.reference,
          element = _ref.element,
          placement = _ref.placement;
      var basePlacement = placement ? getBasePlacement(placement) : null;
      var variation = placement ? getVariation(placement) : null;
      var commonX = reference.x + reference.width / 2 - element.width / 2;
      var commonY = reference.y + reference.height / 2 - element.height / 2;
      var offsets;

      switch (basePlacement) {
        case top:
          offsets = {
            x: commonX,
            y: reference.y - element.height
          };
          break;

        case bottom:
          offsets = {
            x: commonX,
            y: reference.y + reference.height
          };
          break;

        case right:
          offsets = {
            x: reference.x + reference.width,
            y: commonY
          };
          break;

        case left:
          offsets = {
            x: reference.x - element.width,
            y: commonY
          };
          break;

        default:
          offsets = {
            x: reference.x,
            y: reference.y
          };
      }

      var mainAxis = basePlacement ? getMainAxisFromPlacement(basePlacement) : null;

      if (mainAxis != null) {
        var len = mainAxis === 'y' ? 'height' : 'width';

        switch (variation) {
          case start:
            offsets[mainAxis] = Math.floor(offsets[mainAxis]) - Math.floor(reference[len] / 2 - element[len] / 2);
            break;

          case end:
            offsets[mainAxis] = Math.floor(offsets[mainAxis]) + Math.ceil(reference[len] / 2 - element[len] / 2);
            break;
        }
      }

      return offsets;
    }

    function popperOffsets(_ref) {
      var state = _ref.state,
          name = _ref.name;
      // Offsets are the actual position the popper needs to have to be
      // properly positioned near its reference element
      // This is the most basic placement, and will be adjusted by
      // the modifiers in the next step
      state.modifiersData[name] = computeOffsets({
        reference: state.rects.reference,
        element: state.rects.popper,
        strategy: 'absolute',
        placement: state.placement
      });
    } // eslint-disable-next-line import/no-unused-modules


    var popperOffsets$1 = {
      name: 'popperOffsets',
      enabled: true,
      phase: 'read',
      fn: popperOffsets,
      data: {}
    };

    var unsetSides = {
      top: 'auto',
      right: 'auto',
      bottom: 'auto',
      left: 'auto'
    }; // Round the offsets to the nearest suitable subpixel based on the DPR.
    // Zooming can change the DPR, but it seems to report a value that will
    // cleanly divide the values into the appropriate subpixels.

    function roundOffsets(_ref) {
      var x = _ref.x,
          y = _ref.y;
      var win = window;
      var dpr = win.devicePixelRatio || 1;
      return {
        x: Math.round(x * dpr) / dpr || 0,
        y: Math.round(y * dpr) / dpr || 0
      };
    }

    function mapToStyles(_ref2) {
      var _Object$assign2;

      var popper = _ref2.popper,
          popperRect = _ref2.popperRect,
          placement = _ref2.placement,
          offsets = _ref2.offsets,
          position = _ref2.position,
          gpuAcceleration = _ref2.gpuAcceleration,
          adaptive = _ref2.adaptive;

      var _roundOffsets = roundOffsets(offsets),
          x = _roundOffsets.x,
          y = _roundOffsets.y;

      var hasX = offsets.hasOwnProperty('x');
      var hasY = offsets.hasOwnProperty('y');
      var sideX = left;
      var sideY = top;
      var win = window;

      if (adaptive) {
        var offsetParent = getOffsetParent(popper);

        if (offsetParent === getWindow(popper)) {
          offsetParent = getDocumentElement(popper);
        } // $FlowFixMe: force type refinement, we compare offsetParent with window above, but Flow doesn't detect it

        /*:: offsetParent = (offsetParent: Element); */


        if (placement === top) {
          sideY = bottom;
          y -= offsetParent.clientHeight - popperRect.height;
          y *= gpuAcceleration ? 1 : -1;
        }

        if (placement === left) {
          sideX = right;
          x -= offsetParent.clientWidth - popperRect.width;
          x *= gpuAcceleration ? 1 : -1;
        }
      }

      var commonStyles = Object.assign({
        position: position
      }, adaptive && unsetSides);

      if (gpuAcceleration) {
        var _Object$assign;

        return Object.assign(Object.assign({}, commonStyles), {}, (_Object$assign = {}, _Object$assign[sideY] = hasY ? '0' : '', _Object$assign[sideX] = hasX ? '0' : '', _Object$assign.transform = (win.devicePixelRatio || 1) < 2 ? "translate(" + x + "px, " + y + "px)" : "translate3d(" + x + "px, " + y + "px, 0)", _Object$assign));
      }

      return Object.assign(Object.assign({}, commonStyles), {}, (_Object$assign2 = {}, _Object$assign2[sideY] = hasY ? y + "px" : '', _Object$assign2[sideX] = hasX ? x + "px" : '', _Object$assign2.transform = '', _Object$assign2));
    }

    function computeStyles(_ref3) {
      var state = _ref3.state,
          options = _ref3.options;
      var _options$gpuAccelerat = options.gpuAcceleration,
          gpuAcceleration = _options$gpuAccelerat === void 0 ? true : _options$gpuAccelerat,
          _options$adaptive = options.adaptive,
          adaptive = _options$adaptive === void 0 ? true : _options$adaptive;

      {
        var transitionProperty = getComputedStyle$1(state.elements.popper).transitionProperty || '';

        if (adaptive && ['transform', 'top', 'right', 'bottom', 'left'].some(function (property) {
          return transitionProperty.indexOf(property) >= 0;
        })) {
          console.warn(['Popper: Detected CSS transitions on at least one of the following', 'CSS properties: "transform", "top", "right", "bottom", "left".', '\n\n', 'Disable the "computeStyles" modifier\'s `adaptive` option to allow', 'for smooth transitions, or remove these properties from the CSS', 'transition declaration on the popper element if only transitioning', 'opacity or background-color for example.', '\n\n', 'We recommend using the popper element as a wrapper around an inner', 'element that can have any CSS property transitioned for animations.'].join(' '));
        }
      }

      var commonStyles = {
        placement: getBasePlacement(state.placement),
        popper: state.elements.popper,
        popperRect: state.rects.popper,
        gpuAcceleration: gpuAcceleration
      };

      if (state.modifiersData.popperOffsets != null) {
        state.styles.popper = Object.assign(Object.assign({}, state.styles.popper), mapToStyles(Object.assign(Object.assign({}, commonStyles), {}, {
          offsets: state.modifiersData.popperOffsets,
          position: state.options.strategy,
          adaptive: adaptive
        })));
      }

      if (state.modifiersData.arrow != null) {
        state.styles.arrow = Object.assign(Object.assign({}, state.styles.arrow), mapToStyles(Object.assign(Object.assign({}, commonStyles), {}, {
          offsets: state.modifiersData.arrow,
          position: 'absolute',
          adaptive: false
        })));
      }

      state.attributes.popper = Object.assign(Object.assign({}, state.attributes.popper), {}, {
        'data-popper-placement': state.placement
      });
    } // eslint-disable-next-line import/no-unused-modules


    var computeStyles$1 = {
      name: 'computeStyles',
      enabled: true,
      phase: 'beforeWrite',
      fn: computeStyles,
      data: {}
    };

    // and applies them to the HTMLElements such as popper and arrow

    function applyStyles(_ref) {
      var state = _ref.state;
      Object.keys(state.elements).forEach(function (name) {
        var style = state.styles[name] || {};
        var attributes = state.attributes[name] || {};
        var element = state.elements[name]; // arrow is optional + virtual elements

        if (!isHTMLElement(element) || !getNodeName(element)) {
          return;
        } // Flow doesn't support to extend this property, but it's the most
        // effective way to apply styles to an HTMLElement
        // $FlowFixMe


        Object.assign(element.style, style);
        Object.keys(attributes).forEach(function (name) {
          var value = attributes[name];

          if (value === false) {
            element.removeAttribute(name);
          } else {
            element.setAttribute(name, value === true ? '' : value);
          }
        });
      });
    }

    function effect$1(_ref2) {
      var state = _ref2.state;
      var initialStyles = {
        popper: {
          position: state.options.strategy,
          left: '0',
          top: '0',
          margin: '0'
        },
        arrow: {
          position: 'absolute'
        },
        reference: {}
      };
      Object.assign(state.elements.popper.style, initialStyles.popper);

      if (state.elements.arrow) {
        Object.assign(state.elements.arrow.style, initialStyles.arrow);
      }

      return function () {
        Object.keys(state.elements).forEach(function (name) {
          var element = state.elements[name];
          var attributes = state.attributes[name] || {};
          var styleProperties = Object.keys(state.styles.hasOwnProperty(name) ? state.styles[name] : initialStyles[name]); // Set all values to an empty string to unset them

          var style = styleProperties.reduce(function (style, property) {
            style[property] = '';
            return style;
          }, {}); // arrow is optional + virtual elements

          if (!isHTMLElement(element) || !getNodeName(element)) {
            return;
          } // Flow doesn't support to extend this property, but it's the most
          // effective way to apply styles to an HTMLElement
          // $FlowFixMe


          Object.assign(element.style, style);
          Object.keys(attributes).forEach(function (attribute) {
            element.removeAttribute(attribute);
          });
        });
      };
    } // eslint-disable-next-line import/no-unused-modules


    var applyStyles$1 = {
      name: 'applyStyles',
      enabled: true,
      phase: 'write',
      fn: applyStyles,
      effect: effect$1,
      requires: ['computeStyles']
    };

    function distanceAndSkiddingToXY(placement, rects, offset) {
      var basePlacement = getBasePlacement(placement);
      var invertDistance = [left, top].indexOf(basePlacement) >= 0 ? -1 : 1;

      var _ref = typeof offset === 'function' ? offset(Object.assign(Object.assign({}, rects), {}, {
        placement: placement
      })) : offset,
          skidding = _ref[0],
          distance = _ref[1];

      skidding = skidding || 0;
      distance = (distance || 0) * invertDistance;
      return [left, right].indexOf(basePlacement) >= 0 ? {
        x: distance,
        y: skidding
      } : {
        x: skidding,
        y: distance
      };
    }

    function offset(_ref2) {
      var state = _ref2.state,
          options = _ref2.options,
          name = _ref2.name;
      var _options$offset = options.offset,
          offset = _options$offset === void 0 ? [0, 0] : _options$offset;
      var data = placements.reduce(function (acc, placement) {
        acc[placement] = distanceAndSkiddingToXY(placement, state.rects, offset);
        return acc;
      }, {});
      var _data$state$placement = data[state.placement],
          x = _data$state$placement.x,
          y = _data$state$placement.y;

      if (state.modifiersData.popperOffsets != null) {
        state.modifiersData.popperOffsets.x += x;
        state.modifiersData.popperOffsets.y += y;
      }

      state.modifiersData[name] = data;
    } // eslint-disable-next-line import/no-unused-modules


    var offset$1 = {
      name: 'offset',
      enabled: true,
      phase: 'main',
      requires: ['popperOffsets'],
      fn: offset
    };

    var hash$1 = {
      left: 'right',
      right: 'left',
      bottom: 'top',
      top: 'bottom'
    };
    function getOppositePlacement(placement) {
      return placement.replace(/left|right|bottom|top/g, function (matched) {
        return hash$1[matched];
      });
    }

    var hash$2 = {
      start: 'end',
      end: 'start'
    };
    function getOppositeVariationPlacement(placement) {
      return placement.replace(/start|end/g, function (matched) {
        return hash$2[matched];
      });
    }

    function getViewportRect(element) {
      var win = getWindow(element);
      var html = getDocumentElement(element);
      var visualViewport = win.visualViewport;
      var width = html.clientWidth;
      var height = html.clientHeight;
      var x = 0;
      var y = 0; // NB: This isn't supported on iOS <= 12. If the keyboard is open, the popper
      // can be obscured underneath it.
      // Also, `html.clientHeight` adds the bottom bar height in Safari iOS, even
      // if it isn't open, so if this isn't available, the popper will be detected
      // to overflow the bottom of the screen too early.

      if (visualViewport) {
        width = visualViewport.width;
        height = visualViewport.height; // Uses Layout Viewport (like Chrome; Safari does not currently)
        // In Chrome, it returns a value very close to 0 (+/-) but contains rounding
        // errors due to floating point numbers, so we need to check precision.
        // Safari returns a number <= 0, usually < -1 when pinch-zoomed
        // Feature detection fails in mobile emulation mode in Chrome.
        // Math.abs(win.innerWidth / visualViewport.scale - visualViewport.width) <
        // 0.001
        // Fallback here: "Not Safari" userAgent

        if (!/^((?!chrome|android).)*safari/i.test(navigator.userAgent)) {
          x = visualViewport.offsetLeft;
          y = visualViewport.offsetTop;
        }
      }

      return {
        width: width,
        height: height,
        x: x + getWindowScrollBarX(element),
        y: y
      };
    }

    // of the `<html>` and `<body>` rect bounds if horizontally scrollable

    function getDocumentRect(element) {
      var html = getDocumentElement(element);
      var winScroll = getWindowScroll(element);
      var body = element.ownerDocument.body;
      var width = Math.max(html.scrollWidth, html.clientWidth, body ? body.scrollWidth : 0, body ? body.clientWidth : 0);
      var height = Math.max(html.scrollHeight, html.clientHeight, body ? body.scrollHeight : 0, body ? body.clientHeight : 0);
      var x = -winScroll.scrollLeft + getWindowScrollBarX(element);
      var y = -winScroll.scrollTop;

      if (getComputedStyle$1(body || html).direction === 'rtl') {
        x += Math.max(html.clientWidth, body ? body.clientWidth : 0) - width;
      }

      return {
        width: width,
        height: height,
        x: x,
        y: y
      };
    }

    function contains(parent, child) {
      // $FlowFixMe: hasOwnProperty doesn't seem to work in tests
      var isShadow = Boolean(child.getRootNode && child.getRootNode().host); // First, attempt with faster native method

      if (parent.contains(child)) {
        return true;
      } // then fallback to custom implementation with Shadow DOM support
      else if (isShadow) {
          var next = child;

          do {
            if (next && parent.isSameNode(next)) {
              return true;
            } // $FlowFixMe: need a better way to handle this...


            next = next.parentNode || next.host;
          } while (next);
        } // Give up, the result is false


      return false;
    }

    function rectToClientRect(rect) {
      return Object.assign(Object.assign({}, rect), {}, {
        left: rect.x,
        top: rect.y,
        right: rect.x + rect.width,
        bottom: rect.y + rect.height
      });
    }

    function getInnerBoundingClientRect(element) {
      var rect = getBoundingClientRect(element);
      rect.top = rect.top + element.clientTop;
      rect.left = rect.left + element.clientLeft;
      rect.bottom = rect.top + element.clientHeight;
      rect.right = rect.left + element.clientWidth;
      rect.width = element.clientWidth;
      rect.height = element.clientHeight;
      rect.x = rect.left;
      rect.y = rect.top;
      return rect;
    }

    function getClientRectFromMixedType(element, clippingParent) {
      return clippingParent === viewport ? rectToClientRect(getViewportRect(element)) : isHTMLElement(clippingParent) ? getInnerBoundingClientRect(clippingParent) : rectToClientRect(getDocumentRect(getDocumentElement(element)));
    } // A "clipping parent" is an overflowable container with the characteristic of
    // clipping (or hiding) overflowing elements with a position different from
    // `initial`


    function getClippingParents(element) {
      var clippingParents = listScrollParents(element);
      var canEscapeClipping = ['absolute', 'fixed'].indexOf(getComputedStyle$1(element).position) >= 0;
      var clipperElement = canEscapeClipping && isHTMLElement(element) ? getOffsetParent(element) : element;

      if (!isElement(clipperElement)) {
        return [];
      } // $FlowFixMe: https://github.com/facebook/flow/issues/1414


      return clippingParents.filter(function (clippingParent) {
        return isElement(clippingParent) && contains(clippingParent, clipperElement);
      });
    } // Gets the maximum area that the element is visible in due to any number of
    // clipping parents


    function getClippingRect(element, boundary, rootBoundary) {
      var mainClippingParents = boundary === 'clippingParents' ? getClippingParents(element) : [].concat(boundary);
      var clippingParents = [].concat(mainClippingParents, [rootBoundary]);
      var firstClippingParent = clippingParents[0];
      var clippingRect = clippingParents.reduce(function (accRect, clippingParent) {
        var rect = getClientRectFromMixedType(element, clippingParent);
        accRect.top = Math.max(rect.top, accRect.top);
        accRect.right = Math.min(rect.right, accRect.right);
        accRect.bottom = Math.min(rect.bottom, accRect.bottom);
        accRect.left = Math.max(rect.left, accRect.left);
        return accRect;
      }, getClientRectFromMixedType(element, firstClippingParent));
      clippingRect.width = clippingRect.right - clippingRect.left;
      clippingRect.height = clippingRect.bottom - clippingRect.top;
      clippingRect.x = clippingRect.left;
      clippingRect.y = clippingRect.top;
      return clippingRect;
    }

    function getFreshSideObject() {
      return {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0
      };
    }

    function mergePaddingObject(paddingObject) {
      return Object.assign(Object.assign({}, getFreshSideObject()), paddingObject);
    }

    function expandToHashMap(value, keys) {
      return keys.reduce(function (hashMap, key) {
        hashMap[key] = value;
        return hashMap;
      }, {});
    }

    function detectOverflow(state, options) {
      if (options === void 0) {
        options = {};
      }

      var _options = options,
          _options$placement = _options.placement,
          placement = _options$placement === void 0 ? state.placement : _options$placement,
          _options$boundary = _options.boundary,
          boundary = _options$boundary === void 0 ? clippingParents : _options$boundary,
          _options$rootBoundary = _options.rootBoundary,
          rootBoundary = _options$rootBoundary === void 0 ? viewport : _options$rootBoundary,
          _options$elementConte = _options.elementContext,
          elementContext = _options$elementConte === void 0 ? popper : _options$elementConte,
          _options$altBoundary = _options.altBoundary,
          altBoundary = _options$altBoundary === void 0 ? false : _options$altBoundary,
          _options$padding = _options.padding,
          padding = _options$padding === void 0 ? 0 : _options$padding;
      var paddingObject = mergePaddingObject(typeof padding !== 'number' ? padding : expandToHashMap(padding, basePlacements));
      var altContext = elementContext === popper ? reference : popper;
      var referenceElement = state.elements.reference;
      var popperRect = state.rects.popper;
      var element = state.elements[altBoundary ? altContext : elementContext];
      var clippingClientRect = getClippingRect(isElement(element) ? element : element.contextElement || getDocumentElement(state.elements.popper), boundary, rootBoundary);
      var referenceClientRect = getBoundingClientRect(referenceElement);
      var popperOffsets = computeOffsets({
        reference: referenceClientRect,
        element: popperRect,
        strategy: 'absolute',
        placement: placement
      });
      var popperClientRect = rectToClientRect(Object.assign(Object.assign({}, popperRect), popperOffsets));
      var elementClientRect = elementContext === popper ? popperClientRect : referenceClientRect; // positive = overflowing the clipping rect
      // 0 or negative = within the clipping rect

      var overflowOffsets = {
        top: clippingClientRect.top - elementClientRect.top + paddingObject.top,
        bottom: elementClientRect.bottom - clippingClientRect.bottom + paddingObject.bottom,
        left: clippingClientRect.left - elementClientRect.left + paddingObject.left,
        right: elementClientRect.right - clippingClientRect.right + paddingObject.right
      };
      var offsetData = state.modifiersData.offset; // Offsets can be applied only to the popper element

      if (elementContext === popper && offsetData) {
        var offset = offsetData[placement];
        Object.keys(overflowOffsets).forEach(function (key) {
          var multiply = [right, bottom].indexOf(key) >= 0 ? 1 : -1;
          var axis = [top, bottom].indexOf(key) >= 0 ? 'y' : 'x';
          overflowOffsets[key] += offset[axis] * multiply;
        });
      }

      return overflowOffsets;
    }

    /*:: type OverflowsMap = { [ComputedPlacement]: number }; */

    /*;; type OverflowsMap = { [key in ComputedPlacement]: number }; */
    function computeAutoPlacement(state, options) {
      if (options === void 0) {
        options = {};
      }

      var _options = options,
          placement = _options.placement,
          boundary = _options.boundary,
          rootBoundary = _options.rootBoundary,
          padding = _options.padding,
          flipVariations = _options.flipVariations,
          _options$allowedAutoP = _options.allowedAutoPlacements,
          allowedAutoPlacements = _options$allowedAutoP === void 0 ? placements : _options$allowedAutoP;
      var variation = getVariation(placement);
      var placements$1 = (variation ? flipVariations ? variationPlacements : variationPlacements.filter(function (placement) {
        return getVariation(placement) === variation;
      }) : basePlacements).filter(function (placement) {
        return allowedAutoPlacements.indexOf(placement) >= 0;
      }); // $FlowFixMe: Flow seems to have problems with two array unions...

      var overflows = placements$1.reduce(function (acc, placement) {
        acc[placement] = detectOverflow(state, {
          placement: placement,
          boundary: boundary,
          rootBoundary: rootBoundary,
          padding: padding
        })[getBasePlacement(placement)];
        return acc;
      }, {});
      return Object.keys(overflows).sort(function (a, b) {
        return overflows[a] - overflows[b];
      });
    }

    function getExpandedFallbackPlacements(placement) {
      if (getBasePlacement(placement) === auto) {
        return [];
      }

      var oppositePlacement = getOppositePlacement(placement);
      return [getOppositeVariationPlacement(placement), oppositePlacement, getOppositeVariationPlacement(oppositePlacement)];
    }

    function flip(_ref) {
      var state = _ref.state,
          options = _ref.options,
          name = _ref.name;

      if (state.modifiersData[name]._skip) {
        return;
      }

      var _options$mainAxis = options.mainAxis,
          checkMainAxis = _options$mainAxis === void 0 ? true : _options$mainAxis,
          _options$altAxis = options.altAxis,
          checkAltAxis = _options$altAxis === void 0 ? true : _options$altAxis,
          specifiedFallbackPlacements = options.fallbackPlacements,
          padding = options.padding,
          boundary = options.boundary,
          rootBoundary = options.rootBoundary,
          altBoundary = options.altBoundary,
          _options$flipVariatio = options.flipVariations,
          flipVariations = _options$flipVariatio === void 0 ? true : _options$flipVariatio,
          allowedAutoPlacements = options.allowedAutoPlacements;
      var preferredPlacement = state.options.placement;
      var basePlacement = getBasePlacement(preferredPlacement);
      var isBasePlacement = basePlacement === preferredPlacement;
      var fallbackPlacements = specifiedFallbackPlacements || (isBasePlacement || !flipVariations ? [getOppositePlacement(preferredPlacement)] : getExpandedFallbackPlacements(preferredPlacement));
      var placements = [preferredPlacement].concat(fallbackPlacements).reduce(function (acc, placement) {
        return acc.concat(getBasePlacement(placement) === auto ? computeAutoPlacement(state, {
          placement: placement,
          boundary: boundary,
          rootBoundary: rootBoundary,
          padding: padding,
          flipVariations: flipVariations,
          allowedAutoPlacements: allowedAutoPlacements
        }) : placement);
      }, []);
      var referenceRect = state.rects.reference;
      var popperRect = state.rects.popper;
      var checksMap = new Map();
      var makeFallbackChecks = true;
      var firstFittingPlacement = placements[0];

      for (var i = 0; i < placements.length; i++) {
        var placement = placements[i];

        var _basePlacement = getBasePlacement(placement);

        var isStartVariation = getVariation(placement) === start;
        var isVertical = [top, bottom].indexOf(_basePlacement) >= 0;
        var len = isVertical ? 'width' : 'height';
        var overflow = detectOverflow(state, {
          placement: placement,
          boundary: boundary,
          rootBoundary: rootBoundary,
          altBoundary: altBoundary,
          padding: padding
        });
        var mainVariationSide = isVertical ? isStartVariation ? right : left : isStartVariation ? bottom : top;

        if (referenceRect[len] > popperRect[len]) {
          mainVariationSide = getOppositePlacement(mainVariationSide);
        }

        var altVariationSide = getOppositePlacement(mainVariationSide);
        var checks = [];

        if (checkMainAxis) {
          checks.push(overflow[_basePlacement] <= 0);
        }

        if (checkAltAxis) {
          checks.push(overflow[mainVariationSide] <= 0, overflow[altVariationSide] <= 0);
        }

        if (checks.every(function (check) {
          return check;
        })) {
          firstFittingPlacement = placement;
          makeFallbackChecks = false;
          break;
        }

        checksMap.set(placement, checks);
      }

      if (makeFallbackChecks) {
        // `2` may be desired in some cases – research later
        var numberOfChecks = flipVariations ? 3 : 1;

        var _loop = function _loop(_i) {
          var fittingPlacement = placements.find(function (placement) {
            var checks = checksMap.get(placement);

            if (checks) {
              return checks.slice(0, _i).every(function (check) {
                return check;
              });
            }
          });

          if (fittingPlacement) {
            firstFittingPlacement = fittingPlacement;
            return "break";
          }
        };

        for (var _i = numberOfChecks; _i > 0; _i--) {
          var _ret = _loop(_i);

          if (_ret === "break") break;
        }
      }

      if (state.placement !== firstFittingPlacement) {
        state.modifiersData[name]._skip = true;
        state.placement = firstFittingPlacement;
        state.reset = true;
      }
    } // eslint-disable-next-line import/no-unused-modules


    var flip$1 = {
      name: 'flip',
      enabled: true,
      phase: 'main',
      fn: flip,
      requiresIfExists: ['offset'],
      data: {
        _skip: false
      }
    };

    function getAltAxis(axis) {
      return axis === 'x' ? 'y' : 'x';
    }

    function within(min, value, max) {
      return Math.max(min, Math.min(value, max));
    }

    function preventOverflow(_ref) {
      var state = _ref.state,
          options = _ref.options,
          name = _ref.name;
      var _options$mainAxis = options.mainAxis,
          checkMainAxis = _options$mainAxis === void 0 ? true : _options$mainAxis,
          _options$altAxis = options.altAxis,
          checkAltAxis = _options$altAxis === void 0 ? false : _options$altAxis,
          boundary = options.boundary,
          rootBoundary = options.rootBoundary,
          altBoundary = options.altBoundary,
          padding = options.padding,
          _options$tether = options.tether,
          tether = _options$tether === void 0 ? true : _options$tether,
          _options$tetherOffset = options.tetherOffset,
          tetherOffset = _options$tetherOffset === void 0 ? 0 : _options$tetherOffset;
      var overflow = detectOverflow(state, {
        boundary: boundary,
        rootBoundary: rootBoundary,
        padding: padding,
        altBoundary: altBoundary
      });
      var basePlacement = getBasePlacement(state.placement);
      var variation = getVariation(state.placement);
      var isBasePlacement = !variation;
      var mainAxis = getMainAxisFromPlacement(basePlacement);
      var altAxis = getAltAxis(mainAxis);
      var popperOffsets = state.modifiersData.popperOffsets;
      var referenceRect = state.rects.reference;
      var popperRect = state.rects.popper;
      var tetherOffsetValue = typeof tetherOffset === 'function' ? tetherOffset(Object.assign(Object.assign({}, state.rects), {}, {
        placement: state.placement
      })) : tetherOffset;
      var data = {
        x: 0,
        y: 0
      };

      if (!popperOffsets) {
        return;
      }

      if (checkMainAxis) {
        var mainSide = mainAxis === 'y' ? top : left;
        var altSide = mainAxis === 'y' ? bottom : right;
        var len = mainAxis === 'y' ? 'height' : 'width';
        var offset = popperOffsets[mainAxis];
        var min = popperOffsets[mainAxis] + overflow[mainSide];
        var max = popperOffsets[mainAxis] - overflow[altSide];
        var additive = tether ? -popperRect[len] / 2 : 0;
        var minLen = variation === start ? referenceRect[len] : popperRect[len];
        var maxLen = variation === start ? -popperRect[len] : -referenceRect[len]; // We need to include the arrow in the calculation so the arrow doesn't go
        // outside the reference bounds

        var arrowElement = state.elements.arrow;
        var arrowRect = tether && arrowElement ? getLayoutRect(arrowElement) : {
          width: 0,
          height: 0
        };
        var arrowPaddingObject = state.modifiersData['arrow#persistent'] ? state.modifiersData['arrow#persistent'].padding : getFreshSideObject();
        var arrowPaddingMin = arrowPaddingObject[mainSide];
        var arrowPaddingMax = arrowPaddingObject[altSide]; // If the reference length is smaller than the arrow length, we don't want
        // to include its full size in the calculation. If the reference is small
        // and near the edge of a boundary, the popper can overflow even if the
        // reference is not overflowing as well (e.g. virtual elements with no
        // width or height)

        var arrowLen = within(0, referenceRect[len], arrowRect[len]);
        var minOffset = isBasePlacement ? referenceRect[len] / 2 - additive - arrowLen - arrowPaddingMin - tetherOffsetValue : minLen - arrowLen - arrowPaddingMin - tetherOffsetValue;
        var maxOffset = isBasePlacement ? -referenceRect[len] / 2 + additive + arrowLen + arrowPaddingMax + tetherOffsetValue : maxLen + arrowLen + arrowPaddingMax + tetherOffsetValue;
        var arrowOffsetParent = state.elements.arrow && getOffsetParent(state.elements.arrow);
        var clientOffset = arrowOffsetParent ? mainAxis === 'y' ? arrowOffsetParent.clientTop || 0 : arrowOffsetParent.clientLeft || 0 : 0;
        var offsetModifierValue = state.modifiersData.offset ? state.modifiersData.offset[state.placement][mainAxis] : 0;
        var tetherMin = popperOffsets[mainAxis] + minOffset - offsetModifierValue - clientOffset;
        var tetherMax = popperOffsets[mainAxis] + maxOffset - offsetModifierValue;
        var preventedOffset = within(tether ? Math.min(min, tetherMin) : min, offset, tether ? Math.max(max, tetherMax) : max);
        popperOffsets[mainAxis] = preventedOffset;
        data[mainAxis] = preventedOffset - offset;
      }

      if (checkAltAxis) {
        var _mainSide = mainAxis === 'x' ? top : left;

        var _altSide = mainAxis === 'x' ? bottom : right;

        var _offset = popperOffsets[altAxis];

        var _min = _offset + overflow[_mainSide];

        var _max = _offset - overflow[_altSide];

        var _preventedOffset = within(_min, _offset, _max);

        popperOffsets[altAxis] = _preventedOffset;
        data[altAxis] = _preventedOffset - _offset;
      }

      state.modifiersData[name] = data;
    } // eslint-disable-next-line import/no-unused-modules


    var preventOverflow$1 = {
      name: 'preventOverflow',
      enabled: true,
      phase: 'main',
      fn: preventOverflow,
      requiresIfExists: ['offset']
    };

    function arrow(_ref) {
      var _state$modifiersData$;

      var state = _ref.state,
          name = _ref.name;
      var arrowElement = state.elements.arrow;
      var popperOffsets = state.modifiersData.popperOffsets;
      var basePlacement = getBasePlacement(state.placement);
      var axis = getMainAxisFromPlacement(basePlacement);
      var isVertical = [left, right].indexOf(basePlacement) >= 0;
      var len = isVertical ? 'height' : 'width';

      if (!arrowElement || !popperOffsets) {
        return;
      }

      var paddingObject = state.modifiersData[name + "#persistent"].padding;
      var arrowRect = getLayoutRect(arrowElement);
      var minProp = axis === 'y' ? top : left;
      var maxProp = axis === 'y' ? bottom : right;
      var endDiff = state.rects.reference[len] + state.rects.reference[axis] - popperOffsets[axis] - state.rects.popper[len];
      var startDiff = popperOffsets[axis] - state.rects.reference[axis];
      var arrowOffsetParent = getOffsetParent(arrowElement);
      var clientSize = arrowOffsetParent ? axis === 'y' ? arrowOffsetParent.clientHeight || 0 : arrowOffsetParent.clientWidth || 0 : 0;
      var centerToReference = endDiff / 2 - startDiff / 2; // Make sure the arrow doesn't overflow the popper if the center point is
      // outside of the popper bounds

      var min = paddingObject[minProp];
      var max = clientSize - arrowRect[len] - paddingObject[maxProp];
      var center = clientSize / 2 - arrowRect[len] / 2 + centerToReference;
      var offset = within(min, center, max); // Prevents breaking syntax highlighting...

      var axisProp = axis;
      state.modifiersData[name] = (_state$modifiersData$ = {}, _state$modifiersData$[axisProp] = offset, _state$modifiersData$.centerOffset = offset - center, _state$modifiersData$);
    }

    function effect$2(_ref2) {
      var state = _ref2.state,
          options = _ref2.options,
          name = _ref2.name;
      var _options$element = options.element,
          arrowElement = _options$element === void 0 ? '[data-popper-arrow]' : _options$element,
          _options$padding = options.padding,
          padding = _options$padding === void 0 ? 0 : _options$padding;

      if (arrowElement == null) {
        return;
      } // CSS selector


      if (typeof arrowElement === 'string') {
        arrowElement = state.elements.popper.querySelector(arrowElement);

        if (!arrowElement) {
          return;
        }
      }

      {
        if (!isHTMLElement(arrowElement)) {
          console.error(['Popper: "arrow" element must be an HTMLElement (not an SVGElement).', 'To use an SVG arrow, wrap it in an HTMLElement that will be used as', 'the arrow.'].join(' '));
        }
      }

      if (!contains(state.elements.popper, arrowElement)) {
        {
          console.error(['Popper: "arrow" modifier\'s `element` must be a child of the popper', 'element.'].join(' '));
        }

        return;
      }

      state.elements.arrow = arrowElement;
      state.modifiersData[name + "#persistent"] = {
        padding: mergePaddingObject(typeof padding !== 'number' ? padding : expandToHashMap(padding, basePlacements))
      };
    } // eslint-disable-next-line import/no-unused-modules


    var arrow$1 = {
      name: 'arrow',
      enabled: true,
      phase: 'main',
      fn: arrow,
      effect: effect$2,
      requires: ['popperOffsets'],
      requiresIfExists: ['preventOverflow']
    };

    function getSideOffsets(overflow, rect, preventedOffsets) {
      if (preventedOffsets === void 0) {
        preventedOffsets = {
          x: 0,
          y: 0
        };
      }

      return {
        top: overflow.top - rect.height - preventedOffsets.y,
        right: overflow.right - rect.width + preventedOffsets.x,
        bottom: overflow.bottom - rect.height + preventedOffsets.y,
        left: overflow.left - rect.width - preventedOffsets.x
      };
    }

    function isAnySideFullyClipped(overflow) {
      return [top, right, bottom, left].some(function (side) {
        return overflow[side] >= 0;
      });
    }

    function hide(_ref) {
      var state = _ref.state,
          name = _ref.name;
      var referenceRect = state.rects.reference;
      var popperRect = state.rects.popper;
      var preventedOffsets = state.modifiersData.preventOverflow;
      var referenceOverflow = detectOverflow(state, {
        elementContext: 'reference'
      });
      var popperAltOverflow = detectOverflow(state, {
        altBoundary: true
      });
      var referenceClippingOffsets = getSideOffsets(referenceOverflow, referenceRect);
      var popperEscapeOffsets = getSideOffsets(popperAltOverflow, popperRect, preventedOffsets);
      var isReferenceHidden = isAnySideFullyClipped(referenceClippingOffsets);
      var hasPopperEscaped = isAnySideFullyClipped(popperEscapeOffsets);
      state.modifiersData[name] = {
        referenceClippingOffsets: referenceClippingOffsets,
        popperEscapeOffsets: popperEscapeOffsets,
        isReferenceHidden: isReferenceHidden,
        hasPopperEscaped: hasPopperEscaped
      };
      state.attributes.popper = Object.assign(Object.assign({}, state.attributes.popper), {}, {
        'data-popper-reference-hidden': isReferenceHidden,
        'data-popper-escaped': hasPopperEscaped
      });
    } // eslint-disable-next-line import/no-unused-modules


    var hide$1 = {
      name: 'hide',
      enabled: true,
      phase: 'main',
      requiresIfExists: ['preventOverflow'],
      fn: hide
    };

    var defaultModifiers = [eventListeners, popperOffsets$1, computeStyles$1, applyStyles$1, offset$1, flip$1, preventOverflow$1, arrow$1, hide$1];
    var createPopper = /*#__PURE__*/popperGenerator({
      defaultModifiers: defaultModifiers
    }); // eslint-disable-next-line import/no-unused-modules

    /* src\components\select\Select.svelte generated by Svelte v3.23.0 */

    const { console: console_1$1 } = globals;
    const file$c = "src\\components\\select\\Select.svelte";
    const get_default_slot_changes$2 = dirty => ({ prop: dirty[1] & /*item*/ 1024 });
    const get_default_slot_context$2 = ctx => ({ prop: /*item*/ ctx[41] });

    // (196:4) {#if !search && !listIsOpen && selectedItemObj && selectedItemObj[labelField]}
    function create_if_block_4$1(ctx) {
    	let div;
    	let t_value = (/*selectedItemObj*/ ctx[14] && /*selectedItemObj*/ ctx[14][/*labelField*/ ctx[3]] || /*placeholder*/ ctx[5]) + "";
    	let t;

    	const block = {
    		c: function create() {
    			div = element("div");
    			t = text(t_value);
    			this.h();
    		},
    		l: function claim(nodes) {
    			div = claim_element(nodes, "DIV", { class: true });
    			var div_nodes = children(div);
    			t = claim_text(div_nodes, t_value);
    			div_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(div, "class", "text-gray-900 mb-2 ml-4 padding-top-2125 svelte-1b8ry7e");
    			add_location(div, file$c, 196, 6, 6080);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div, anchor);
    			append_dev(div, t);
    		},
    		p: function update(ctx, dirty) {
    			if (dirty[0] & /*selectedItemObj, labelField, placeholder*/ 16424 && t_value !== (t_value = (/*selectedItemObj*/ ctx[14] && /*selectedItemObj*/ ctx[14][/*labelField*/ ctx[3]] || /*placeholder*/ ctx[5]) + "")) set_data_dev(t, t_value);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_4$1.name,
    		type: "if",
    		source: "(196:4) {#if !search && !listIsOpen && selectedItemObj && selectedItemObj[labelField]}",
    		ctx
    	});

    	return block;
    }

    // (203:4) {#if selectedItemObj && selectedItemObj[labelField]}
    function create_if_block_3$1(ctx) {
    	let div;
    	let i;
    	let mounted;
    	let dispose;

    	const block = {
    		c: function create() {
    			div = element("div");
    			i = element("i");
    			this.h();
    		},
    		l: function claim(nodes) {
    			div = claim_element(nodes, "DIV", { class: true });
    			var div_nodes = children(div);
    			i = claim_element(div_nodes, "I", { class: true });
    			children(i).forEach(detach_dev);
    			div_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(i, "class", "fas fa-times");
    			add_location(i, file$c, 209, 8, 6498);
    			attr_dev(div, "class", "form-control mb-0 close-icon svelte-1b8ry7e");
    			add_location(div, file$c, 203, 6, 6336);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div, anchor);
    			append_dev(div, i);

    			if (!mounted) {
    				dispose = listen_dev(div, "click", /*click_handler*/ ctx[35], false, false, false);
    				mounted = true;
    			}
    		},
    		p: noop,
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div);
    			mounted = false;
    			dispose();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_3$1.name,
    		type: "if",
    		source: "(203:4) {#if selectedItemObj && selectedItemObj[labelField]}",
    		ctx
    	});

    	return block;
    }

    // (215:4) {#if !listIsOpen && !(selectedItemObj && selectedItemObj[labelField])}
    function create_if_block_2$1(ctx) {
    	let div;
    	let i;
    	let mounted;
    	let dispose;

    	const block = {
    		c: function create() {
    			div = element("div");
    			i = element("i");
    			this.h();
    		},
    		l: function claim(nodes) {
    			div = claim_element(nodes, "DIV", { class: true });
    			var div_nodes = children(div);
    			i = claim_element(div_nodes, "I", { class: true });
    			children(i).forEach(detach_dev);
    			div_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(i, "class", "fas fa-angle-down");
    			add_location(i, file$c, 216, 8, 6748);
    			attr_dev(div, "class", "form-control mb-0 close-icon svelte-1b8ry7e");
    			add_location(div, file$c, 215, 6, 6674);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div, anchor);
    			append_dev(div, i);

    			if (!mounted) {
    				dispose = listen_dev(div, "click", /*openList*/ ctx[18], false, false, false);
    				mounted = true;
    			}
    		},
    		p: noop,
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div);
    			mounted = false;
    			dispose();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_2$1.name,
    		type: "if",
    		source: "(215:4) {#if !listIsOpen && !(selectedItemObj && selectedItemObj[labelField])}",
    		ctx
    	});

    	return block;
    }

    // (221:4) {#if listIsOpen}
    function create_if_block$4(ctx) {
    	let ul;
    	let t;
    	let current;
    	let if_block = (!/*items*/ ctx[2] || !/*items*/ ctx[2].length) && create_if_block_1$2(ctx);

    	const virtuallist = new VirtualList({
    			props: {
    				items: /*filteredItems*/ ctx[12],
    				itemHeight: /*itemHeight*/ ctx[8],
    				$$slots: {
    					default: [
    						create_default_slot$5,
    						({ item }) => ({ 41: item }),
    						({ item }) => [0, item ? 1024 : 0]
    					]
    				},
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const block = {
    		c: function create() {
    			ul = element("ul");
    			if (if_block) if_block.c();
    			t = space();
    			create_component(virtuallist.$$.fragment);
    			this.h();
    		},
    		l: function claim(nodes) {
    			ul = claim_element(nodes, "UL", { class: true, style: true, tabindex: true });
    			var ul_nodes = children(ul);
    			if (if_block) if_block.l(ul_nodes);
    			t = claim_space(ul_nodes);
    			claim_component(virtuallist.$$.fragment, ul_nodes);
    			ul_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(ul, "class", "absolute text-gray-700 py-1 w-1/2 border border-black-900 rounded\r\n        search-list svelte-1b8ry7e");
    			set_style(ul, "height", /*height*/ ctx[6]);
    			attr_dev(ul, "tabindex", "-1");
    			add_location(ul, file$c, 221, 6, 6838);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, ul, anchor);
    			if (if_block) if_block.m(ul, null);
    			append_dev(ul, t);
    			mount_component(virtuallist, ul, null);
    			/*ul_binding*/ ctx[38](ul);
    			current = true;
    		},
    		p: function update(ctx, dirty) {
    			if (!/*items*/ ctx[2] || !/*items*/ ctx[2].length) {
    				if (if_block) ; else {
    					if_block = create_if_block_1$2(ctx);
    					if_block.c();
    					if_block.m(ul, t);
    				}
    			} else if (if_block) {
    				if_block.d(1);
    				if_block = null;
    			}

    			const virtuallist_changes = {};
    			if (dirty[0] & /*filteredItems*/ 4096) virtuallist_changes.items = /*filteredItems*/ ctx[12];
    			if (dirty[0] & /*itemHeight*/ 256) virtuallist_changes.itemHeight = /*itemHeight*/ ctx[8];

    			if (dirty[0] & /*selectedItemObj, valueField, highlightedItemObj, labelField*/ 24600 | dirty[1] & /*$$scope, item*/ 1536) {
    				virtuallist_changes.$$scope = { dirty, ctx };
    			}

    			virtuallist.$set(virtuallist_changes);

    			if (!current || dirty[0] & /*height*/ 64) {
    				set_style(ul, "height", /*height*/ ctx[6]);
    			}
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(virtuallist.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(virtuallist.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(ul);
    			if (if_block) if_block.d();
    			destroy_component(virtuallist);
    			/*ul_binding*/ ctx[38](null);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block$4.name,
    		type: "if",
    		source: "(221:4) {#if listIsOpen}",
    		ctx
    	});

    	return block;
    }

    // (228:8) {#if !items || !items.length}
    function create_if_block_1$2(ctx) {
    	let i;
    	let t;

    	const block = {
    		c: function create() {
    			i = element("i");
    			t = text("No matches found");
    			this.h();
    		},
    		l: function claim(nodes) {
    			i = claim_element(nodes, "I", {});
    			var i_nodes = children(i);
    			t = claim_text(i_nodes, "No matches found");
    			i_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			add_location(i, file$c, 228, 10, 7086);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, i, anchor);
    			append_dev(i, t);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(i);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_1$2.name,
    		type: "if",
    		source: "(228:8) {#if !items || !items.length}",
    		ctx
    	});

    	return block;
    }

    // (241:32) {item[labelField]}
    function fallback_block$1(ctx) {
    	let t_value = /*item*/ ctx[41][/*labelField*/ ctx[3]] + "";
    	let t;

    	const block = {
    		c: function create() {
    			t = text(t_value);
    		},
    		l: function claim(nodes) {
    			t = claim_text(nodes, t_value);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, t, anchor);
    		},
    		p: function update(ctx, dirty) {
    			if (dirty[0] & /*labelField*/ 8 | dirty[1] & /*item*/ 1024 && t_value !== (t_value = /*item*/ ctx[41][/*labelField*/ ctx[3]] + "")) set_data_dev(t, t_value);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(t);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: fallback_block$1.name,
    		type: "fallback",
    		source: "(241:32) {item[labelField]}",
    		ctx
    	});

    	return block;
    }

    // (232:8) <VirtualList items="{filteredItems}" let:item {itemHeight}>
    function create_default_slot$5(ctx) {
    	let li;
    	let current;
    	let mounted;
    	let dispose;
    	const default_slot_template = /*$$slots*/ ctx[31].default;
    	const default_slot = create_slot(default_slot_template, ctx, /*$$scope*/ ctx[40], get_default_slot_context$2);
    	const default_slot_or_fallback = default_slot || fallback_block$1(ctx);

    	function click_handler_1(...args) {
    		return /*click_handler_1*/ ctx[36](/*item*/ ctx[41], ...args);
    	}

    	function mouseover_handler(...args) {
    		return /*mouseover_handler*/ ctx[37](/*item*/ ctx[41], ...args);
    	}

    	const block = {
    		c: function create() {
    			li = element("li");
    			if (default_slot_or_fallback) default_slot_or_fallback.c();
    			this.h();
    		},
    		l: function claim(nodes) {
    			li = claim_element(nodes, "LI", { class: true });
    			var li_nodes = children(li);
    			if (default_slot_or_fallback) default_slot_or_fallback.l(li_nodes);
    			li_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(li, "class", "rounded hover:bg-gray-400 py-2 px-4 block whitespace-no-wrap");
    			toggle_class(li, "bg-gray-300", /*selectedItemObj*/ ctx[14] && /*selectedItemObj*/ ctx[14][/*valueField*/ ctx[4]] == /*item*/ ctx[41][/*valueField*/ ctx[4]]);
    			toggle_class(li, "bg-gray-400", /*highlightedItemObj*/ ctx[13] && /*highlightedItemObj*/ ctx[13][/*valueField*/ ctx[4]] == /*item*/ ctx[41][/*valueField*/ ctx[4]]);
    			add_location(li, file$c, 232, 10, 7262);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, li, anchor);

    			if (default_slot_or_fallback) {
    				default_slot_or_fallback.m(li, null);
    			}

    			current = true;

    			if (!mounted) {
    				dispose = [
    					listen_dev(li, "click", click_handler_1, false, false, false),
    					listen_dev(li, "mouseover", mouseover_handler, false, false, false)
    				];

    				mounted = true;
    			}
    		},
    		p: function update(new_ctx, dirty) {
    			ctx = new_ctx;

    			if (default_slot) {
    				if (default_slot.p && dirty[1] & /*$$scope, item*/ 1536) {
    					update_slot(default_slot, default_slot_template, ctx, /*$$scope*/ ctx[40], dirty, get_default_slot_changes$2, get_default_slot_context$2);
    				}
    			} else {
    				if (default_slot_or_fallback && default_slot_or_fallback.p && dirty[0] & /*labelField*/ 8 | dirty[1] & /*item*/ 1024) {
    					default_slot_or_fallback.p(ctx, dirty);
    				}
    			}

    			if (dirty[0] & /*selectedItemObj, valueField*/ 16400 | dirty[1] & /*item*/ 1024) {
    				toggle_class(li, "bg-gray-300", /*selectedItemObj*/ ctx[14] && /*selectedItemObj*/ ctx[14][/*valueField*/ ctx[4]] == /*item*/ ctx[41][/*valueField*/ ctx[4]]);
    			}

    			if (dirty[0] & /*highlightedItemObj, valueField*/ 8208 | dirty[1] & /*item*/ 1024) {
    				toggle_class(li, "bg-gray-400", /*highlightedItemObj*/ ctx[13] && /*highlightedItemObj*/ ctx[13][/*valueField*/ ctx[4]] == /*item*/ ctx[41][/*valueField*/ ctx[4]]);
    			}
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(default_slot_or_fallback, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(default_slot_or_fallback, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(li);
    			if (default_slot_or_fallback) default_slot_or_fallback.d(detaching);
    			mounted = false;
    			run_all(dispose);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot$5.name,
    		type: "slot",
    		source: "(232:8) <VirtualList items=\\\"{filteredItems}\\\" let:item {itemHeight}>",
    		ctx
    	});

    	return block;
    }

    function create_fragment$g(ctx) {
    	let div1;
    	let div0;
    	let input;
    	let input_placeholder_value;
    	let t0;
    	let t1;
    	let t2;
    	let t3;
    	let clickOutside_action;
    	let current;
    	let mounted;
    	let dispose;
    	let if_block0 = !/*search*/ ctx[9] && !/*listIsOpen*/ ctx[0] && /*selectedItemObj*/ ctx[14] && /*selectedItemObj*/ ctx[14][/*labelField*/ ctx[3]] && create_if_block_4$1(ctx);
    	let if_block1 = /*selectedItemObj*/ ctx[14] && /*selectedItemObj*/ ctx[14][/*labelField*/ ctx[3]] && create_if_block_3$1(ctx);
    	let if_block2 = !/*listIsOpen*/ ctx[0] && !(/*selectedItemObj*/ ctx[14] && /*selectedItemObj*/ ctx[14][/*labelField*/ ctx[3]]) && create_if_block_2$1(ctx);
    	let if_block3 = /*listIsOpen*/ ctx[0] && create_if_block$4(ctx);

    	const block = {
    		c: function create() {
    			div1 = element("div");
    			div0 = element("div");
    			input = element("input");
    			t0 = space();
    			if (if_block0) if_block0.c();
    			t1 = space();
    			if (if_block1) if_block1.c();
    			t2 = space();
    			if (if_block2) if_block2.c();
    			t3 = space();
    			if (if_block3) if_block3.c();
    			this.h();
    		},
    		l: function claim(nodes) {
    			div1 = claim_element(nodes, "DIV", { style: true });
    			var div1_nodes = children(div1);
    			div0 = claim_element(div1_nodes, "DIV", { class: true });
    			var div0_nodes = children(div0);

    			input = claim_element(div0_nodes, "INPUT", {
    				type: true,
    				style: true,
    				class: true,
    				placeholder: true
    			});

    			t0 = claim_space(div0_nodes);
    			if (if_block0) if_block0.l(div0_nodes);
    			t1 = claim_space(div0_nodes);
    			if (if_block1) if_block1.l(div0_nodes);
    			t2 = claim_space(div0_nodes);
    			if (if_block2) if_block2.l(div0_nodes);
    			t3 = claim_space(div0_nodes);
    			if (if_block3) if_block3.l(div0_nodes);
    			div0_nodes.forEach(detach_dev);
    			div1_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(input, "type", "search");
    			set_style(input, "padding-right", "2rem");
    			attr_dev(input, "class", "appearance-none block w-full text-gray-900 border border-black-900\r\n      rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white\r\n      focus:border-blue-600");

    			attr_dev(input, "placeholder", input_placeholder_value = /*selectedItemObj*/ ctx[14] && /*selectedItemObj*/ ctx[14][/*labelField*/ ctx[3]]
    			? ""
    			: /*placeholder*/ ctx[5]);

    			add_location(input, file$c, 178, 4, 5344);
    			attr_dev(div0, "class", "search-select svelte-1b8ry7e");
    			add_location(div0, file$c, 176, 2, 5261);
    			set_style(div1, "width", /*width*/ ctx[7]);
    			add_location(div1, file$c, 172, 0, 5166);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div1, anchor);
    			append_dev(div1, div0);
    			append_dev(div0, input);
    			/*input_binding*/ ctx[32](input);
    			set_input_value(input, /*search*/ ctx[9]);
    			append_dev(div0, t0);
    			if (if_block0) if_block0.m(div0, null);
    			append_dev(div0, t1);
    			if (if_block1) if_block1.m(div0, null);
    			append_dev(div0, t2);
    			if (if_block2) if_block2.m(div0, null);
    			append_dev(div0, t3);
    			if (if_block3) if_block3.m(div0, null);
    			/*div1_binding*/ ctx[39](div1);
    			current = true;

    			if (!mounted) {
    				dispose = [
    					listen_dev(input, "input", /*input_input_handler*/ ctx[33]),
    					listen_dev(input, "focus", /*onFocus*/ ctx[20], false, false, false),
    					listen_dev(input, "click", /*openList*/ ctx[18], false, false, false),
    					listen_dev(input, "keydown", /*openList*/ ctx[18], false, false, false),
    					listen_dev(input, "focusout", /*focusout_handler*/ ctx[34], false, false, false),
    					action_destroyer(clickOutside_action = clickOutside.call(null, div0)),
    					listen_dev(div0, "click_outside", /*closeList*/ ctx[17], false, false, false),
    					listen_dev(div1, "keydown", /*handleKeydown*/ ctx[19], false, false, false)
    				];

    				mounted = true;
    			}
    		},
    		p: function update(ctx, dirty) {
    			if (!current || dirty[0] & /*selectedItemObj, labelField, placeholder*/ 16424 && input_placeholder_value !== (input_placeholder_value = /*selectedItemObj*/ ctx[14] && /*selectedItemObj*/ ctx[14][/*labelField*/ ctx[3]]
    			? ""
    			: /*placeholder*/ ctx[5])) {
    				attr_dev(input, "placeholder", input_placeholder_value);
    			}

    			if (dirty[0] & /*search*/ 512) {
    				set_input_value(input, /*search*/ ctx[9]);
    			}

    			if (!/*search*/ ctx[9] && !/*listIsOpen*/ ctx[0] && /*selectedItemObj*/ ctx[14] && /*selectedItemObj*/ ctx[14][/*labelField*/ ctx[3]]) {
    				if (if_block0) {
    					if_block0.p(ctx, dirty);
    				} else {
    					if_block0 = create_if_block_4$1(ctx);
    					if_block0.c();
    					if_block0.m(div0, t1);
    				}
    			} else if (if_block0) {
    				if_block0.d(1);
    				if_block0 = null;
    			}

    			if (/*selectedItemObj*/ ctx[14] && /*selectedItemObj*/ ctx[14][/*labelField*/ ctx[3]]) {
    				if (if_block1) {
    					if_block1.p(ctx, dirty);
    				} else {
    					if_block1 = create_if_block_3$1(ctx);
    					if_block1.c();
    					if_block1.m(div0, t2);
    				}
    			} else if (if_block1) {
    				if_block1.d(1);
    				if_block1 = null;
    			}

    			if (!/*listIsOpen*/ ctx[0] && !(/*selectedItemObj*/ ctx[14] && /*selectedItemObj*/ ctx[14][/*labelField*/ ctx[3]])) {
    				if (if_block2) {
    					if_block2.p(ctx, dirty);
    				} else {
    					if_block2 = create_if_block_2$1(ctx);
    					if_block2.c();
    					if_block2.m(div0, t3);
    				}
    			} else if (if_block2) {
    				if_block2.d(1);
    				if_block2 = null;
    			}

    			if (/*listIsOpen*/ ctx[0]) {
    				if (if_block3) {
    					if_block3.p(ctx, dirty);

    					if (dirty[0] & /*listIsOpen*/ 1) {
    						transition_in(if_block3, 1);
    					}
    				} else {
    					if_block3 = create_if_block$4(ctx);
    					if_block3.c();
    					transition_in(if_block3, 1);
    					if_block3.m(div0, null);
    				}
    			} else if (if_block3) {
    				group_outros();

    				transition_out(if_block3, 1, 1, () => {
    					if_block3 = null;
    				});

    				check_outros();
    			}

    			if (!current || dirty[0] & /*width*/ 128) {
    				set_style(div1, "width", /*width*/ ctx[7]);
    			}
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(if_block3);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(if_block3);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div1);
    			/*input_binding*/ ctx[32](null);
    			if (if_block0) if_block0.d();
    			if (if_block1) if_block1.d();
    			if (if_block2) if_block2.d();
    			if (if_block3) if_block3.d();
    			/*div1_binding*/ ctx[39](null);
    			mounted = false;
    			run_all(dispose);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$g.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$g($$self, $$props, $$invalidate) {
    	const dispatch = createEventDispatcher();
    	let { items = [] } = $$props;
    	let { listIsOpen = false } = $$props;
    	let { labelField = "label" } = $$props;
    	let { valueField = "value" } = $$props;
    	let { placeholder = "Select item" } = $$props;
    	let { openOnFocus = true } = $$props;
    	let { fuseShouldSort = true } = $$props;
    	let { fuseThreshold = 0.6 } = $$props; //0.6
    	let { fuseLocation = 0 } = $$props;
    	let { fuseDistance = 90 } = $$props; //90
    	let { searchFields = [labelField] } = $$props;
    	let { height = "12rem" } = $$props;
    	let { width = "100%" } = $$props;
    	let { itemHeight = undefined } = $$props;
    	let search = "";
    	let search_element;
    	let ulElement;
    	let filteredItems = [];
    	let popper;

    	let fuseOptions = {
    		shouldSort: fuseShouldSort,
    		threshold: fuseThreshold,
    		location: fuseLocation,
    		distance: fuseDistance,
    		maxPatternLength: 32,
    		minMatchCharLength: 1,
    		keys: searchFields
    	};

    	let highlightedItemIndex = -1;
    	let highlightedItemObj = {};
    	let { selectedItemId = null } = $$props;
    	let selectedItemObj = {};
    	let mainElement; // DOM reference

    	function onSelect(item) {
    		//		console.log('onSelect',item)
    		//highlightedItemObj = item
    		//selectedItemObj = item // clone?
    		$$invalidate(1, selectedItemId = item[valueField]);

    		$$invalidate(9, search = null); //item[labelField]
    		closeList();
    	}

    	function closeList() {
    		if (popper) popper.destroy();
    		$$invalidate(0, listIsOpen = false);
    		$$invalidate(13, highlightedItemObj = null);
    		highlightedItemIndex = -1;
    		$$invalidate(9, search = null);
    	}

    	async function openList(e) {
    		//console.log('openList()', e)
    		if (e.type != "keydown") search_element.select();

    		if (!listIsOpen) {
    			$$invalidate(0, listIsOpen = true);
    			await tick();
    			console.log("createPopper");
    			window.process = { env: { NODE_ENV: "production" } }; // Kretenizam, use https://github.com/rollup/plugins/tree/master/packages/replace
    			$$invalidate(11, ulElement.style.width = search_element.offsetWidth + "px" || "20em", ulElement);

    			popper = createPopper(search_element, ulElement, {
    				placement: "bottom-start",
    				strategy: "fixed"
    			});

    			await tick();
    			popper.update();
    		}
    	}

    	/*
    	function highlight(item){
    		highlightedItemObj = item
    		//highlightedItemIndex = index
    }
    */
    	function handleKeydown(event) {
    		// console.log('$$props', $$props)
    		//    console.log('$$rest', $$rest)
    		//    console.log('$$restProps', $$restProps)
    		// for (const key of Object.keys($$props)) {
    		// console.log('key ', key, '=', $$props[key])
    		//      if (key !== "children" && key !== "$$scope" && key !== "$$slots") {
    		//        rest[key] = $$props[key];
    		//    }
    		//}
    		if (!mainElement.contains(event.target)) return;

    		//console.log(listIsOpen, event)
    		// Enter
    		if (event.keyCode == 13 && listIsOpen && highlightedItemObj) {
    			event.preventDefault();

    			//selectedItemObj = { ...highlightedItemObj }
    			$$invalidate(1, selectedItemId = highlightedItemObj[valueField]);

    			$$invalidate(9, search = null); //selectedItemObj[labelField]
    			closeList();
    			return;
    		}

    		// Escape
    		if (event.keyCode == 27) {
    			event.preventDefault();
    			closeList();
    			return;
    		}

    		// Key Down
    		if (event.keyCode == 40) {
    			highlightedItemIndex++;
    			if (highlightedItemIndex >= filteredItems.length) highlightedItemIndex = 0;
    			$$invalidate(13, highlightedItemObj = filteredItems[highlightedItemIndex]);
    			event.preventDefault();
    		}

    		// Key Up
    		if (event.keyCode == 38) {
    			highlightedItemIndex--;
    			if (highlightedItemIndex < 0) highlightedItemIndex = filteredItems.length - 1;
    			$$invalidate(13, highlightedItemObj = filteredItems[highlightedItemIndex]);
    			event.preventDefault();
    		}

    		let ulElement2 = ulElement && ulElement.firstElementChild;
    		let clientHeight = ulElement2 && ulElement2.clientHeight;
    		let scrollHeight = ulElement2 && ulElement2.scrollHeight;

    		if (clientHeight && scrollHeight && filteredItems && filteredItems.length) {
    			ulElement2.scrollTop = scrollHeight / filteredItems.length * highlightedItemIndex - clientHeight / 2 + 20;
    		} else ulElement2.scrollTop = 0;
    	}

    	function onFocus(event) {
    		if (openOnFocus) openList(event);
    		dispatch("focus", event.detail);
    	}

    	const writable_props = [
    		"items",
    		"listIsOpen",
    		"labelField",
    		"valueField",
    		"placeholder",
    		"openOnFocus",
    		"fuseShouldSort",
    		"fuseThreshold",
    		"fuseLocation",
    		"fuseDistance",
    		"searchFields",
    		"height",
    		"width",
    		"itemHeight",
    		"selectedItemId"
    	];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console_1$1.warn(`<Select> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("Select", $$slots, ['default']);

    	function input_binding($$value) {
    		binding_callbacks[$$value ? "unshift" : "push"](() => {
    			$$invalidate(10, search_element = $$value);
    		});
    	}

    	function input_input_handler() {
    		search = this.value;
    		$$invalidate(9, search);
    	}

    	const focusout_handler = event => {
    		if (!mainElement.contains(event.relatedTarget)) closeList();
    	};

    	const click_handler = () => {
    		$$invalidate(9, search = null);
    		$$invalidate(1, selectedItemId = null);
    	};

    	const click_handler_1 = item => onSelect(item);

    	const mouseover_handler = item => {
    		$$invalidate(13, highlightedItemObj = item);
    	};

    	function ul_binding($$value) {
    		binding_callbacks[$$value ? "unshift" : "push"](() => {
    			$$invalidate(11, ulElement = $$value);
    		});
    	}

    	function div1_binding($$value) {
    		binding_callbacks[$$value ? "unshift" : "push"](() => {
    			$$invalidate(15, mainElement = $$value);
    		});
    	}

    	$$self.$set = $$props => {
    		if ("items" in $$props) $$invalidate(2, items = $$props.items);
    		if ("listIsOpen" in $$props) $$invalidate(0, listIsOpen = $$props.listIsOpen);
    		if ("labelField" in $$props) $$invalidate(3, labelField = $$props.labelField);
    		if ("valueField" in $$props) $$invalidate(4, valueField = $$props.valueField);
    		if ("placeholder" in $$props) $$invalidate(5, placeholder = $$props.placeholder);
    		if ("openOnFocus" in $$props) $$invalidate(21, openOnFocus = $$props.openOnFocus);
    		if ("fuseShouldSort" in $$props) $$invalidate(22, fuseShouldSort = $$props.fuseShouldSort);
    		if ("fuseThreshold" in $$props) $$invalidate(23, fuseThreshold = $$props.fuseThreshold);
    		if ("fuseLocation" in $$props) $$invalidate(24, fuseLocation = $$props.fuseLocation);
    		if ("fuseDistance" in $$props) $$invalidate(25, fuseDistance = $$props.fuseDistance);
    		if ("searchFields" in $$props) $$invalidate(26, searchFields = $$props.searchFields);
    		if ("height" in $$props) $$invalidate(6, height = $$props.height);
    		if ("width" in $$props) $$invalidate(7, width = $$props.width);
    		if ("itemHeight" in $$props) $$invalidate(8, itemHeight = $$props.itemHeight);
    		if ("selectedItemId" in $$props) $$invalidate(1, selectedItemId = $$props.selectedItemId);
    		if ("$$scope" in $$props) $$invalidate(40, $$scope = $$props.$$scope);
    	};

    	$$self.$capture_state = () => ({
    		VirtualList,
    		clickOutside,
    		Fuse,
    		tick,
    		createPopper,
    		createEventDispatcher,
    		dispatch,
    		items,
    		listIsOpen,
    		labelField,
    		valueField,
    		placeholder,
    		openOnFocus,
    		fuseShouldSort,
    		fuseThreshold,
    		fuseLocation,
    		fuseDistance,
    		searchFields,
    		height,
    		width,
    		itemHeight,
    		search,
    		search_element,
    		ulElement,
    		filteredItems,
    		popper,
    		fuseOptions,
    		highlightedItemIndex,
    		highlightedItemObj,
    		selectedItemId,
    		selectedItemObj,
    		mainElement,
    		onSelect,
    		closeList,
    		openList,
    		handleKeydown,
    		onFocus
    	});

    	$$self.$inject_state = $$props => {
    		if ("items" in $$props) $$invalidate(2, items = $$props.items);
    		if ("listIsOpen" in $$props) $$invalidate(0, listIsOpen = $$props.listIsOpen);
    		if ("labelField" in $$props) $$invalidate(3, labelField = $$props.labelField);
    		if ("valueField" in $$props) $$invalidate(4, valueField = $$props.valueField);
    		if ("placeholder" in $$props) $$invalidate(5, placeholder = $$props.placeholder);
    		if ("openOnFocus" in $$props) $$invalidate(21, openOnFocus = $$props.openOnFocus);
    		if ("fuseShouldSort" in $$props) $$invalidate(22, fuseShouldSort = $$props.fuseShouldSort);
    		if ("fuseThreshold" in $$props) $$invalidate(23, fuseThreshold = $$props.fuseThreshold);
    		if ("fuseLocation" in $$props) $$invalidate(24, fuseLocation = $$props.fuseLocation);
    		if ("fuseDistance" in $$props) $$invalidate(25, fuseDistance = $$props.fuseDistance);
    		if ("searchFields" in $$props) $$invalidate(26, searchFields = $$props.searchFields);
    		if ("height" in $$props) $$invalidate(6, height = $$props.height);
    		if ("width" in $$props) $$invalidate(7, width = $$props.width);
    		if ("itemHeight" in $$props) $$invalidate(8, itemHeight = $$props.itemHeight);
    		if ("search" in $$props) $$invalidate(9, search = $$props.search);
    		if ("search_element" in $$props) $$invalidate(10, search_element = $$props.search_element);
    		if ("ulElement" in $$props) $$invalidate(11, ulElement = $$props.ulElement);
    		if ("filteredItems" in $$props) $$invalidate(12, filteredItems = $$props.filteredItems);
    		if ("popper" in $$props) popper = $$props.popper;
    		if ("fuseOptions" in $$props) $$invalidate(30, fuseOptions = $$props.fuseOptions);
    		if ("highlightedItemIndex" in $$props) highlightedItemIndex = $$props.highlightedItemIndex;
    		if ("highlightedItemObj" in $$props) $$invalidate(13, highlightedItemObj = $$props.highlightedItemObj);
    		if ("selectedItemId" in $$props) $$invalidate(1, selectedItemId = $$props.selectedItemId);
    		if ("selectedItemObj" in $$props) $$invalidate(14, selectedItemObj = $$props.selectedItemObj);
    		if ("mainElement" in $$props) $$invalidate(15, mainElement = $$props.mainElement);
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	$$self.$$.update = () => {
    		if ($$self.$$.dirty[0] & /*listIsOpen, search, items*/ 517) {
    			 if (listIsOpen) if (!search) {
    				//    console.log( 'filteredItems = items' )
    				$$invalidate(12, filteredItems = items);
    			} else {
    				//      console.log( 'filteredItems = fuse.search(search)' )
    				let fuse = new Fuse(items, fuseOptions);

    				$$invalidate(12, filteredItems = fuse.search(search));
    			} //      console.log('filteredItems.count = ', filteredItems.length)
    		}

    		if ($$self.$$.dirty[0] & /*selectedItemId, filteredItems, valueField, selectedItemObj*/ 20498) {
    			 $$invalidate(14, selectedItemObj = !selectedItemId
    			? {}
    			: filteredItems.find(function (element) {
    					return element[valueField] == selectedItemId;
    				}) || selectedItemObj);
    		}
    	};

    	return [
    		listIsOpen,
    		selectedItemId,
    		items,
    		labelField,
    		valueField,
    		placeholder,
    		height,
    		width,
    		itemHeight,
    		search,
    		search_element,
    		ulElement,
    		filteredItems,
    		highlightedItemObj,
    		selectedItemObj,
    		mainElement,
    		onSelect,
    		closeList,
    		openList,
    		handleKeydown,
    		onFocus,
    		openOnFocus,
    		fuseShouldSort,
    		fuseThreshold,
    		fuseLocation,
    		fuseDistance,
    		searchFields,
    		popper,
    		highlightedItemIndex,
    		dispatch,
    		fuseOptions,
    		$$slots,
    		input_binding,
    		input_input_handler,
    		focusout_handler,
    		click_handler,
    		click_handler_1,
    		mouseover_handler,
    		ul_binding,
    		div1_binding,
    		$$scope
    	];
    }

    class Select extends SvelteComponentDev {
    	constructor(options) {
    		super(options);

    		init(
    			this,
    			options,
    			instance$g,
    			create_fragment$g,
    			safe_not_equal,
    			{
    				items: 2,
    				listIsOpen: 0,
    				labelField: 3,
    				valueField: 4,
    				placeholder: 5,
    				openOnFocus: 21,
    				fuseShouldSort: 22,
    				fuseThreshold: 23,
    				fuseLocation: 24,
    				fuseDistance: 25,
    				searchFields: 26,
    				height: 6,
    				width: 7,
    				itemHeight: 8,
    				selectedItemId: 1
    			},
    			[-1, -1]
    		);

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "Select",
    			options,
    			id: create_fragment$g.name
    		});
    	}

    	get items() {
    		throw new Error("<Select>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set items(value) {
    		throw new Error("<Select>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get listIsOpen() {
    		throw new Error("<Select>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set listIsOpen(value) {
    		throw new Error("<Select>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get labelField() {
    		throw new Error("<Select>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set labelField(value) {
    		throw new Error("<Select>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get valueField() {
    		throw new Error("<Select>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set valueField(value) {
    		throw new Error("<Select>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get placeholder() {
    		throw new Error("<Select>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set placeholder(value) {
    		throw new Error("<Select>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get openOnFocus() {
    		throw new Error("<Select>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set openOnFocus(value) {
    		throw new Error("<Select>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get fuseShouldSort() {
    		throw new Error("<Select>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set fuseShouldSort(value) {
    		throw new Error("<Select>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get fuseThreshold() {
    		throw new Error("<Select>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set fuseThreshold(value) {
    		throw new Error("<Select>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get fuseLocation() {
    		throw new Error("<Select>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set fuseLocation(value) {
    		throw new Error("<Select>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get fuseDistance() {
    		throw new Error("<Select>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set fuseDistance(value) {
    		throw new Error("<Select>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get searchFields() {
    		throw new Error("<Select>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set searchFields(value) {
    		throw new Error("<Select>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get height() {
    		throw new Error("<Select>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set height(value) {
    		throw new Error("<Select>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get width() {
    		throw new Error("<Select>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set width(value) {
    		throw new Error("<Select>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get itemHeight() {
    		throw new Error("<Select>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set itemHeight(value) {
    		throw new Error("<Select>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get selectedItemId() {
    		throw new Error("<Select>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set selectedItemId(value) {
    		throw new Error("<Select>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}
    }

    function is_date(obj) {
        return Object.prototype.toString.call(obj) === '[object Date]';
    }

    function get_interpolator(a, b) {
        if (a === b || a !== a)
            return () => a;
        const type = typeof a;
        if (type !== typeof b || Array.isArray(a) !== Array.isArray(b)) {
            throw new Error('Cannot interpolate values of different type');
        }
        if (Array.isArray(a)) {
            const arr = b.map((bi, i) => {
                return get_interpolator(a[i], bi);
            });
            return t => arr.map(fn => fn(t));
        }
        if (type === 'object') {
            if (!a || !b)
                throw new Error('Object cannot be null');
            if (is_date(a) && is_date(b)) {
                a = a.getTime();
                b = b.getTime();
                const delta = b - a;
                return t => new Date(a + t * delta);
            }
            const keys = Object.keys(b);
            const interpolators = {};
            keys.forEach(key => {
                interpolators[key] = get_interpolator(a[key], b[key]);
            });
            return t => {
                const result = {};
                keys.forEach(key => {
                    result[key] = interpolators[key](t);
                });
                return result;
            };
        }
        if (type === 'number') {
            const delta = b - a;
            return t => a + t * delta;
        }
        throw new Error(`Cannot interpolate ${type} values`);
    }
    function tweened(value, defaults = {}) {
        const store = writable(value);
        let task;
        let target_value = value;
        function set(new_value, opts) {
            if (value == null) {
                store.set(value = new_value);
                return Promise.resolve();
            }
            target_value = new_value;
            let previous_task = task;
            let started = false;
            let { delay = 0, duration = 400, easing = identity, interpolate = get_interpolator } = assign(assign({}, defaults), opts);
            if (duration === 0) {
                if (previous_task) {
                    previous_task.abort();
                    previous_task = null;
                }
                store.set(value = target_value);
                return Promise.resolve();
            }
            const start = now() + delay;
            let fn;
            task = loop(now => {
                if (now < start)
                    return true;
                if (!started) {
                    fn = interpolate(value, new_value);
                    if (typeof duration === 'function')
                        duration = duration(value, new_value);
                    started = true;
                }
                if (previous_task) {
                    previous_task.abort();
                    previous_task = null;
                }
                const elapsed = now - start;
                if (elapsed > duration) {
                    store.set(value = new_value);
                    return false;
                }
                // @ts-ignore
                store.set(value = fn(easing(elapsed / duration)));
                return true;
            });
            return task.promise;
        }
        return {
            set,
            update: (fn, opts) => set(fn(target_value, value), opts),
            subscribe: store.subscribe
        };
    }

    const createStyle = ({
      from = 0,
      to = 1,
      reverse = false,
      duration = 300,
      delay = 0,
      css = {},
      onChange = () => false,
      onEnd = () => false,
      easing
    }) => {
      const animation = tweened(reverse ? to : from, {
        duration,
        delay,
        easing
      });
      animation.subscribe(t => {
        let newStyle = "";
        for (let item in css) {
          const {
            input,
            output,
            onComplete = () => false,
            beforeStart = () => false
          } = css[item];
          const inRange = input.filter(i => i <= t).reverse()[0];
          const index = input.indexOf(inRange);
          let val;
          if (!inRange && inRange !== 0) {
            val = output[0];
            beforeStart();
          } else {
            if (input.length - 1 === index) {
              val = output[output.length - 1];
              input[input.length - 1] <= t && onComplete();
            } else {
              const endRange = input[index + 1];
              const percent = ((t - inRange) * 100) / (endRange - inRange);
              const firstItem = output[index];
              const lastItem = output[index + 1];
              if (typeof lastItem === "object") {
                val = "";
                lastItem.map(i => {
                  val += firstItem + ((i - firstItem) * percent) / 100;
                  val += " ";
                });
              } else {
                val = firstItem + ((lastItem - firstItem) * percent) / 100;
              }
            }
          }
          newStyle += `${item}: ${val};`;
        }
        onChange(newStyle);
        if (t === to || t === from) {
          onEnd();
        }
      });
      return {
        play: () => animation.set(to),
        reverse: () => animation.set(from)
      };
    };

    /* node_modules\svelte-checkbox\Checkbox.svelte generated by Svelte v3.23.0 */
    const file$d = "node_modules\\svelte-checkbox\\Checkbox.svelte";

    function create_fragment$h(ctx) {
    	let div;
    	let input;
    	let t;
    	let svg;
    	let rect0;
    	let rect1;
    	let path;
    	let div_class_value;
    	let mounted;
    	let dispose;

    	const block = {
    		c: function create() {
    			div = element("div");
    			input = element("input");
    			t = space();
    			svg = svg_element("svg");
    			rect0 = svg_element("rect");
    			rect1 = svg_element("rect");
    			path = svg_element("path");
    			this.h();
    		},
    		l: function claim(nodes) {
    			div = claim_element(nodes, "DIV", { id: true, class: true, style: true });
    			var div_nodes = children(div);
    			input = claim_element(div_nodes, "INPUT", { type: true, name: true, class: true });
    			t = claim_space(div_nodes);

    			svg = claim_element(
    				div_nodes,
    				"svg",
    				{
    					class: true,
    					preserveAspectRatio: true,
    					viewBox: true
    				},
    				1
    			);

    			var svg_nodes = children(svg);
    			rect0 = claim_element(svg_nodes, "rect", { class: true, rx: true }, 1);
    			children(rect0).forEach(detach_dev);
    			rect1 = claim_element(svg_nodes, "rect", { class: true, style: true, rx: true }, 1);
    			children(rect1).forEach(detach_dev);
    			path = claim_element(svg_nodes, "path", { style: true, class: true, d: true }, 1);
    			children(path).forEach(detach_dev);
    			svg_nodes.forEach(detach_dev);
    			div_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(input, "type", "checkbox");
    			attr_dev(input, "name", /*name*/ ctx[2]);
    			attr_dev(input, "class", "svelte-1krq52k");
    			add_location(input, file$d, 152, 2, 6270);
    			attr_dev(rect0, "class", "checkbox__border svelte-1krq52k");
    			attr_dev(rect0, "rx", "15%");
    			add_location(rect0, file$d, 154, 4, 6411);
    			attr_dev(rect1, "class", "checkbox__border -active svelte-1krq52k");
    			attr_dev(rect1, "style", /*borderStyle*/ ctx[7]);
    			attr_dev(rect1, "rx", "15%");
    			add_location(rect1, file$d, 155, 4, 6458);
    			attr_dev(path, "style", /*checkStyle*/ ctx[8]);
    			attr_dev(path, "class", "checkbox__check svelte-1krq52k");
    			attr_dev(path, "d", "M 89.5 13 L 46 71 L 28 54");
    			add_location(path, file$d, 156, 4, 6533);
    			attr_dev(svg, "class", "checkbox__svg svelte-1krq52k");
    			attr_dev(svg, "preserveAspectRatio", "none");
    			attr_dev(svg, "viewBox", "0 0 100 100");
    			add_location(svg, file$d, 153, 2, 6330);
    			attr_dev(div, "id", /*id*/ ctx[3]);
    			attr_dev(div, "class", div_class_value = "checkbox " + /*$$props*/ ctx[10].class + " svelte-1krq52k");
    			set_style(div, "width", /*size*/ ctx[1]);
    			set_style(div, "height", /*size*/ ctx[1]);
    			toggle_class(div, "-changeBg", /*changeBg*/ ctx[6]);
    			toggle_class(div, "-checked", /*checked*/ ctx[0] || !/*canChange*/ ctx[5]);
    			add_location(div, file$d, 145, 0, 6091);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div, anchor);
    			append_dev(div, input);
    			append_dev(div, t);
    			append_dev(div, svg);
    			append_dev(svg, rect0);
    			append_dev(svg, rect1);
    			append_dev(svg, path);
    			/*div_binding*/ ctx[18](div);

    			if (!mounted) {
    				dispose = listen_dev(input, "change", /*handleChange*/ ctx[9], false, false, false);
    				mounted = true;
    			}
    		},
    		p: function update(ctx, [dirty]) {
    			if (dirty & /*name*/ 4) {
    				attr_dev(input, "name", /*name*/ ctx[2]);
    			}

    			if (dirty & /*borderStyle*/ 128) {
    				attr_dev(rect1, "style", /*borderStyle*/ ctx[7]);
    			}

    			if (dirty & /*checkStyle*/ 256) {
    				attr_dev(path, "style", /*checkStyle*/ ctx[8]);
    			}

    			if (dirty & /*id*/ 8) {
    				attr_dev(div, "id", /*id*/ ctx[3]);
    			}

    			if (dirty & /*$$props*/ 1024 && div_class_value !== (div_class_value = "checkbox " + /*$$props*/ ctx[10].class + " svelte-1krq52k")) {
    				attr_dev(div, "class", div_class_value);
    			}

    			if (dirty & /*size*/ 2) {
    				set_style(div, "width", /*size*/ ctx[1]);
    			}

    			if (dirty & /*size*/ 2) {
    				set_style(div, "height", /*size*/ ctx[1]);
    			}

    			if (dirty & /*$$props, changeBg*/ 1088) {
    				toggle_class(div, "-changeBg", /*changeBg*/ ctx[6]);
    			}

    			if (dirty & /*$$props, checked, canChange*/ 1057) {
    				toggle_class(div, "-checked", /*checked*/ ctx[0] || !/*canChange*/ ctx[5]);
    			}
    		},
    		i: noop,
    		o: noop,
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div);
    			/*div_binding*/ ctx[18](null);
    			mounted = false;
    			dispose();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$h.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$h($$self, $$props, $$invalidate) {
    	let self,
    		canChange = true,
    		changeBg = false,
    		{ checked = false } = $$props,
    		{ size = "3rem" } = $$props,
    		{ name = "" } = $$props,
    		{ id = "" } = $$props,
    		borderStyle,
    		checkStyle,
    		{ primaryColor = "#242432" } = $$props,
    		{ secondaryColor = "#d8d8ea" } = $$props;

    	const dispatch = createEventDispatcher();

    	const animationOptions = {
    		to: 100,
    		duration: 900,
    		easing: sineInOut,
    		reverse: checked
    	};

    	const borderAnimation = createStyle({
    		...animationOptions,
    		css: {
    			"stroke-dashoffset": {
    				input: [0, 45, 75],
    				output: [342, -150, -307],
    				onComplete: () => $$invalidate(6, changeBg = true)
    			},
    			"stroke-dasharray": {
    				input: [0, 45, 75],
    				output: [342, 154, [0, 310]]
    			},
    			opacity: { input: [0, 5], output: [0, 1] }
    		},
    		onChange: style => $$invalidate(7, borderStyle = style),
    		onEnd: () => $$invalidate(5, canChange = true)
    	});

    	const checkAnimation = createStyle({
    		...animationOptions,
    		css: {
    			"stroke-dashoffset": {
    				input: [65, 100],
    				output: [200, -20],
    				beforeStart: () => $$invalidate(6, changeBg = false)
    			},
    			"stroke-dasharray": { input: [65, 100], output: [200, 96] }
    		},
    		onChange: style => $$invalidate(8, checkStyle = style)
    	});

    	const handleChange = () => {
    		if (!canChange) return false;

    		if (checked) {
    			borderAnimation.reverse();
    			checkAnimation.reverse();
    		} else {
    			borderAnimation.play();
    			checkAnimation.play();
    		}

    		$$invalidate(5, canChange = false);
    		$$invalidate(0, checked = !checked);
    		dispatch("change", checked);
    	};

    	const setProp = (prop, val) => self.style.setProperty(prop, val);

    	onMount(() => {
    		setProp("--checkbox-color-primary", primaryColor);
    		setProp("--checkbox-color-secondary", secondaryColor);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("Checkbox", $$slots, []);

    	function div_binding($$value) {
    		binding_callbacks[$$value ? "unshift" : "push"](() => {
    			$$invalidate(4, self = $$value);
    		});
    	}

    	$$self.$set = $$new_props => {
    		$$invalidate(10, $$props = assign(assign({}, $$props), exclude_internal_props($$new_props)));
    		if ("checked" in $$new_props) $$invalidate(0, checked = $$new_props.checked);
    		if ("size" in $$new_props) $$invalidate(1, size = $$new_props.size);
    		if ("name" in $$new_props) $$invalidate(2, name = $$new_props.name);
    		if ("id" in $$new_props) $$invalidate(3, id = $$new_props.id);
    		if ("primaryColor" in $$new_props) $$invalidate(11, primaryColor = $$new_props.primaryColor);
    		if ("secondaryColor" in $$new_props) $$invalidate(12, secondaryColor = $$new_props.secondaryColor);
    	};

    	$$self.$capture_state = () => ({
    		createEventDispatcher,
    		onMount,
    		sineInOut,
    		createStyle,
    		self,
    		canChange,
    		changeBg,
    		checked,
    		size,
    		name,
    		id,
    		borderStyle,
    		checkStyle,
    		primaryColor,
    		secondaryColor,
    		dispatch,
    		animationOptions,
    		borderAnimation,
    		checkAnimation,
    		handleChange,
    		setProp
    	});

    	$$self.$inject_state = $$new_props => {
    		$$invalidate(10, $$props = assign(assign({}, $$props), $$new_props));
    		if ("self" in $$props) $$invalidate(4, self = $$new_props.self);
    		if ("canChange" in $$props) $$invalidate(5, canChange = $$new_props.canChange);
    		if ("changeBg" in $$props) $$invalidate(6, changeBg = $$new_props.changeBg);
    		if ("checked" in $$props) $$invalidate(0, checked = $$new_props.checked);
    		if ("size" in $$props) $$invalidate(1, size = $$new_props.size);
    		if ("name" in $$props) $$invalidate(2, name = $$new_props.name);
    		if ("id" in $$props) $$invalidate(3, id = $$new_props.id);
    		if ("borderStyle" in $$props) $$invalidate(7, borderStyle = $$new_props.borderStyle);
    		if ("checkStyle" in $$props) $$invalidate(8, checkStyle = $$new_props.checkStyle);
    		if ("primaryColor" in $$props) $$invalidate(11, primaryColor = $$new_props.primaryColor);
    		if ("secondaryColor" in $$props) $$invalidate(12, secondaryColor = $$new_props.secondaryColor);
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	$$props = exclude_internal_props($$props);

    	return [
    		checked,
    		size,
    		name,
    		id,
    		self,
    		canChange,
    		changeBg,
    		borderStyle,
    		checkStyle,
    		handleChange,
    		$$props,
    		primaryColor,
    		secondaryColor,
    		dispatch,
    		animationOptions,
    		borderAnimation,
    		checkAnimation,
    		setProp,
    		div_binding
    	];
    }

    class Checkbox extends SvelteComponentDev {
    	constructor(options) {
    		super(options);

    		init(this, options, instance$h, create_fragment$h, safe_not_equal, {
    			checked: 0,
    			size: 1,
    			name: 2,
    			id: 3,
    			primaryColor: 11,
    			secondaryColor: 12
    		});

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "Checkbox",
    			options,
    			id: create_fragment$h.name
    		});
    	}

    	get checked() {
    		throw new Error("<Checkbox>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set checked(value) {
    		throw new Error("<Checkbox>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get size() {
    		throw new Error("<Checkbox>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set size(value) {
    		throw new Error("<Checkbox>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get name() {
    		throw new Error("<Checkbox>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set name(value) {
    		throw new Error("<Checkbox>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get id() {
    		throw new Error("<Checkbox>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set id(value) {
    		throw new Error("<Checkbox>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get primaryColor() {
    		throw new Error("<Checkbox>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set primaryColor(value) {
    		throw new Error("<Checkbox>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get secondaryColor() {
    		throw new Error("<Checkbox>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set secondaryColor(value) {
    		throw new Error("<Checkbox>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}
    }

    /* src\components\forms\ClientForm.svelte generated by Svelte v3.23.0 */
    const file$e = "src\\components\\forms\\ClientForm.svelte";

    // (1:0) <script>    import { onMount, onDestroy }
    function create_catch_block(ctx) {
    	const block = {
    		c: noop,
    		l: noop,
    		m: noop,
    		i: noop,
    		o: noop,
    		d: noop
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_catch_block.name,
    		type: "catch",
    		source: "(1:0) <script>    import { onMount, onDestroy }",
    		ctx
    	});

    	return block;
    }

    // (1:0) <script>    import { onMount, onDestroy }
    function create_then_block(ctx) {
    	const block = {
    		c: noop,
    		l: noop,
    		m: noop,
    		i: noop,
    		o: noop,
    		d: noop
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_then_block.name,
    		type: "then",
    		source: "(1:0) <script>    import { onMount, onDestroy }",
    		ctx
    	});

    	return block;
    }

    // (123:20)     <Spinner />  {/await}
    function create_pending_block(ctx) {
    	let current;
    	const spinner = new Spinner({ $$inline: true });

    	const block = {
    		c: function create() {
    			create_component(spinner.$$.fragment);
    		},
    		l: function claim(nodes) {
    			claim_component(spinner.$$.fragment, nodes);
    		},
    		m: function mount(target, anchor) {
    			mount_component(spinner, target, anchor);
    			current = true;
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(spinner.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(spinner.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			destroy_component(spinner, detaching);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_pending_block.name,
    		type: "pending",
    		source: "(123:20)     <Spinner />  {/await}",
    		ctx
    	});

    	return block;
    }

    // (141:6) {#if isClientNameDirty && isClientNameEmpty}
    function create_if_block_6(ctx) {
    	let p;
    	let t;

    	const block = {
    		c: function create() {
    			p = element("p");
    			t = text("Please fill out this field.");
    			this.h();
    		},
    		l: function claim(nodes) {
    			p = claim_element(nodes, "P", { class: true });
    			var p_nodes = children(p);
    			t = claim_text(p_nodes, "Please fill out this field.");
    			p_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(p, "class", "text-red-500 text-xs italic");
    			add_location(p, file$e, 141, 8, 4007);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, p, anchor);
    			append_dev(p, t);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(p);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_6.name,
    		type: "if",
    		source: "(141:6) {#if isClientNameDirty && isClientNameEmpty}",
    		ctx
    	});

    	return block;
    }

    // (154:6) {#if isEmailDirty && isEmailInvalid}
    function create_if_block_5$1(ctx) {
    	let p;
    	let t;

    	const block = {
    		c: function create() {
    			p = element("p");
    			t = text("Please enter a correct email address.");
    			this.h();
    		},
    		l: function claim(nodes) {
    			p = claim_element(nodes, "P", { class: true });
    			var p_nodes = children(p);
    			t = claim_text(p_nodes, "Please enter a correct email address.");
    			p_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(p, "class", "text-red-500 text-xs italic");
    			add_location(p, file$e, 154, 8, 4554);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, p, anchor);
    			append_dev(p, t);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(p);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_5$1.name,
    		type: "if",
    		source: "(154:6) {#if isEmailDirty && isEmailInvalid}",
    		ctx
    	});

    	return block;
    }

    // (172:6) {#if isPhoneDirty && isPhoneEmpty}
    function create_if_block_4$2(ctx) {
    	let p;
    	let t;

    	const block = {
    		c: function create() {
    			p = element("p");
    			t = text("Please fill out this field.");
    			this.h();
    		},
    		l: function claim(nodes) {
    			p = claim_element(nodes, "P", { class: true });
    			var p_nodes = children(p);
    			t = claim_text(p_nodes, "Please fill out this field.");
    			p_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(p, "class", "text-red-500 text-xs italic");
    			add_location(p, file$e, 172, 8, 5187);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, p, anchor);
    			append_dev(p, t);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(p);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_4$2.name,
    		type: "if",
    		source: "(172:6) {#if isPhoneDirty && isPhoneEmpty}",
    		ctx
    	});

    	return block;
    }

    // (182:6) {#if isPaymentMethodDirty && isPaymentMethodEmpty}
    function create_if_block_3$2(ctx) {
    	let p;
    	let t;

    	const block = {
    		c: function create() {
    			p = element("p");
    			t = text("Please fill out this field.");
    			this.h();
    		},
    		l: function claim(nodes) {
    			p = claim_element(nodes, "P", { class: true });
    			var p_nodes = children(p);
    			t = claim_text(p_nodes, "Please fill out this field.");
    			p_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(p, "class", "text-red-500 text-xs italic");
    			add_location(p, file$e, 182, 8, 5612);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, p, anchor);
    			append_dev(p, t);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(p);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_3$2.name,
    		type: "if",
    		source: "(182:6) {#if isPaymentMethodDirty && isPaymentMethodEmpty}",
    		ctx
    	});

    	return block;
    }

    // (198:6) {#if isAddressDirty && isAddressEmpty}
    function create_if_block_2$2(ctx) {
    	let p;
    	let t;

    	const block = {
    		c: function create() {
    			p = element("p");
    			t = text("Please fill out this field.");
    			this.h();
    		},
    		l: function claim(nodes) {
    			p = claim_element(nodes, "P", { class: true });
    			var p_nodes = children(p);
    			t = claim_text(p_nodes, "Please fill out this field.");
    			p_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(p, "class", "text-red-500 text-xs italic");
    			add_location(p, file$e, 198, 8, 6234);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, p, anchor);
    			append_dev(p, t);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(p);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_2$2.name,
    		type: "if",
    		source: "(198:6) {#if isAddressDirty && isAddressEmpty}",
    		ctx
    	});

    	return block;
    }

    // (211:6) {#if isEmployeeDirty && isEmployeeEmpty}
    function create_if_block_1$3(ctx) {
    	let p;
    	let t;

    	const block = {
    		c: function create() {
    			p = element("p");
    			t = text("Please fill out this field.");
    			this.h();
    		},
    		l: function claim(nodes) {
    			p = claim_element(nodes, "P", { class: true });
    			var p_nodes = children(p);
    			t = claim_text(p_nodes, "Please fill out this field.");
    			p_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(p, "class", "text-red-500 text-xs italic");
    			add_location(p, file$e, 211, 8, 6688);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, p, anchor);
    			append_dev(p, t);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(p);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_1$3.name,
    		type: "if",
    		source: "(211:6) {#if isEmployeeDirty && isEmployeeEmpty}",
    		ctx
    	});

    	return block;
    }

    // (221:6) {#if isCompanyDirty && isCompanyEmpty}
    function create_if_block$5(ctx) {
    	let p;
    	let t;

    	const block = {
    		c: function create() {
    			p = element("p");
    			t = text("Please fill out this field.");
    			this.h();
    		},
    		l: function claim(nodes) {
    			p = claim_element(nodes, "P", { class: true });
    			var p_nodes = children(p);
    			t = claim_text(p_nodes, "Please fill out this field.");
    			p_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(p, "class", "text-red-500 text-xs italic");
    			add_location(p, file$e, 221, 8, 7082);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, p, anchor);
    			append_dev(p, t);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(p);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block$5.name,
    		type: "if",
    		source: "(221:6) {#if isCompanyDirty && isCompanyEmpty}",
    		ctx
    	});

    	return block;
    }

    function create_fragment$i(ctx) {
    	let promise;
    	let t0;
    	let form;
    	let div0;
    	let h2;
    	let t1;
    	let t2;
    	let div3;
    	let div1;
    	let input0;
    	let t3;
    	let t4;
    	let div2;
    	let input1;
    	let t5;
    	let t6;
    	let div6;
    	let div4;
    	let input2;
    	let t7;
    	let t8;
    	let div5;
    	let updating_selectedItemId;
    	let t9;
    	let t10;
    	let div8;
    	let div7;
    	let input3;
    	let t11;
    	let t12;
    	let div11;
    	let div9;
    	let updating_selectedItemId_1;
    	let t13;
    	let t14;
    	let div10;
    	let updating_selectedItemId_2;
    	let t15;
    	let t16;
    	let div13;
    	let div12;
    	let button0;
    	let t17;
    	let t18;
    	let button1;
    	let t19;
    	let current;
    	let mounted;
    	let dispose;

    	let info = {
    		ctx,
    		current: null,
    		token: null,
    		pending: create_pending_block,
    		then: create_then_block,
    		catch: create_catch_block,
    		blocks: [,,,]
    	};

    	handle_promise(promise = /*allPromises*/ ctx[13], info);
    	let if_block0 = /*isClientNameDirty*/ ctx[14] && /*isClientNameEmpty*/ ctx[21] && create_if_block_6(ctx);
    	let if_block1 = /*isEmailDirty*/ ctx[15] && /*isEmailInvalid*/ ctx[22] && create_if_block_5$1(ctx);
    	let if_block2 = /*isPhoneDirty*/ ctx[16] && /*isPhoneEmpty*/ ctx[23] && create_if_block_4$2(ctx);

    	function select0_selectedItemId_binding(value) {
    		/*select0_selectedItemId_binding*/ ctx[41].call(null, value);
    	}

    	let select0_props = {
    		items: /*payMethodData*/ ctx[12],
    		placeholder: "Select Payment Method"
    	};

    	if (/*selectedPaymentMethod*/ ctx[4] !== void 0) {
    		select0_props.selectedItemId = /*selectedPaymentMethod*/ ctx[4];
    	}

    	const select0 = new Select({ props: select0_props, $$inline: true });
    	binding_callbacks.push(() => bind(select0, "selectedItemId", select0_selectedItemId_binding));
    	select0.$on("focus", /*focus_handler_3*/ ctx[42]);
    	let if_block3 = /*isPaymentMethodDirty*/ ctx[18] && /*isPaymentMethodEmpty*/ ctx[25] && create_if_block_3$2(ctx);
    	let if_block4 = /*isAddressDirty*/ ctx[17] && /*isAddressEmpty*/ ctx[24] && create_if_block_2$2(ctx);

    	function select1_selectedItemId_binding(value) {
    		/*select1_selectedItemId_binding*/ ctx[45].call(null, value);
    	}

    	let select1_props = {
    		items: /*employeesData*/ ctx[10],
    		placeholder: "Select Employee"
    	};

    	if (/*selectedEmployee*/ ctx[6] !== void 0) {
    		select1_props.selectedItemId = /*selectedEmployee*/ ctx[6];
    	}

    	const select1 = new Select({ props: select1_props, $$inline: true });
    	binding_callbacks.push(() => bind(select1, "selectedItemId", select1_selectedItemId_binding));
    	select1.$on("focus", /*focus_handler_5*/ ctx[46]);
    	let if_block5 = /*isEmployeeDirty*/ ctx[20] && /*isEmployeeEmpty*/ ctx[27] && create_if_block_1$3(ctx);

    	function select2_selectedItemId_binding(value) {
    		/*select2_selectedItemId_binding*/ ctx[47].call(null, value);
    	}

    	let select2_props = {
    		items: /*companiesData*/ ctx[11],
    		placeholder: "Select Company"
    	};

    	if (/*selectedCompany*/ ctx[5] !== void 0) {
    		select2_props.selectedItemId = /*selectedCompany*/ ctx[5];
    	}

    	const select2 = new Select({ props: select2_props, $$inline: true });
    	binding_callbacks.push(() => bind(select2, "selectedItemId", select2_selectedItemId_binding));
    	select2.$on("focus", /*focus_handler_6*/ ctx[48]);
    	let if_block6 = /*isCompanyDirty*/ ctx[19] && /*isCompanyEmpty*/ ctx[26] && create_if_block$5(ctx);

    	const block = {
    		c: function create() {
    			info.block.c();
    			t0 = space();
    			form = element("form");
    			div0 = element("div");
    			h2 = element("h2");
    			t1 = text(/*title*/ ctx[9]);
    			t2 = space();
    			div3 = element("div");
    			div1 = element("div");
    			input0 = element("input");
    			t3 = space();
    			if (if_block0) if_block0.c();
    			t4 = space();
    			div2 = element("div");
    			input1 = element("input");
    			t5 = space();
    			if (if_block1) if_block1.c();
    			t6 = space();
    			div6 = element("div");
    			div4 = element("div");
    			input2 = element("input");
    			t7 = space();
    			if (if_block2) if_block2.c();
    			t8 = space();
    			div5 = element("div");
    			create_component(select0.$$.fragment);
    			t9 = space();
    			if (if_block3) if_block3.c();
    			t10 = space();
    			div8 = element("div");
    			div7 = element("div");
    			input3 = element("input");
    			t11 = space();
    			if (if_block4) if_block4.c();
    			t12 = space();
    			div11 = element("div");
    			div9 = element("div");
    			create_component(select1.$$.fragment);
    			t13 = space();
    			if (if_block5) if_block5.c();
    			t14 = space();
    			div10 = element("div");
    			create_component(select2.$$.fragment);
    			t15 = space();
    			if (if_block6) if_block6.c();
    			t16 = space();
    			div13 = element("div");
    			div12 = element("div");
    			button0 = element("button");
    			t17 = text("Add");
    			t18 = space();
    			button1 = element("button");
    			t19 = text("Cancel");
    			this.h();
    		},
    		l: function claim(nodes) {
    			info.block.l(nodes);
    			t0 = claim_space(nodes);
    			form = claim_element(nodes, "FORM", { class: true });
    			var form_nodes = children(form);
    			div0 = claim_element(form_nodes, "DIV", {});
    			var div0_nodes = children(div0);
    			h2 = claim_element(div0_nodes, "H2", { class: true });
    			var h2_nodes = children(h2);
    			t1 = claim_text(h2_nodes, /*title*/ ctx[9]);
    			h2_nodes.forEach(detach_dev);
    			div0_nodes.forEach(detach_dev);
    			t2 = claim_space(form_nodes);
    			div3 = claim_element(form_nodes, "DIV", { class: true });
    			var div3_nodes = children(div3);
    			div1 = claim_element(div3_nodes, "DIV", { class: true });
    			var div1_nodes = children(div1);

    			input0 = claim_element(div1_nodes, "INPUT", {
    				class: true,
    				type: true,
    				placeholder: true
    			});

    			t3 = claim_space(div1_nodes);
    			if (if_block0) if_block0.l(div1_nodes);
    			div1_nodes.forEach(detach_dev);
    			t4 = claim_space(div3_nodes);
    			div2 = claim_element(div3_nodes, "DIV", { class: true });
    			var div2_nodes = children(div2);

    			input1 = claim_element(div2_nodes, "INPUT", {
    				class: true,
    				type: true,
    				placeholder: true
    			});

    			t5 = claim_space(div2_nodes);
    			if (if_block1) if_block1.l(div2_nodes);
    			div2_nodes.forEach(detach_dev);
    			div3_nodes.forEach(detach_dev);
    			t6 = claim_space(form_nodes);
    			div6 = claim_element(form_nodes, "DIV", { class: true });
    			var div6_nodes = children(div6);
    			div4 = claim_element(div6_nodes, "DIV", { class: true });
    			var div4_nodes = children(div4);

    			input2 = claim_element(div4_nodes, "INPUT", {
    				class: true,
    				type: true,
    				placeholder: true
    			});

    			t7 = claim_space(div4_nodes);
    			if (if_block2) if_block2.l(div4_nodes);
    			div4_nodes.forEach(detach_dev);
    			t8 = claim_space(div6_nodes);
    			div5 = claim_element(div6_nodes, "DIV", { class: true });
    			var div5_nodes = children(div5);
    			claim_component(select0.$$.fragment, div5_nodes);
    			t9 = claim_space(div5_nodes);
    			if (if_block3) if_block3.l(div5_nodes);
    			div5_nodes.forEach(detach_dev);
    			div6_nodes.forEach(detach_dev);
    			t10 = claim_space(form_nodes);
    			div8 = claim_element(form_nodes, "DIV", { class: true });
    			var div8_nodes = children(div8);
    			div7 = claim_element(div8_nodes, "DIV", { class: true });
    			var div7_nodes = children(div7);

    			input3 = claim_element(div7_nodes, "INPUT", {
    				class: true,
    				type: true,
    				placeholder: true
    			});

    			t11 = claim_space(div7_nodes);
    			if (if_block4) if_block4.l(div7_nodes);
    			div7_nodes.forEach(detach_dev);
    			div8_nodes.forEach(detach_dev);
    			t12 = claim_space(form_nodes);
    			div11 = claim_element(form_nodes, "DIV", { class: true });
    			var div11_nodes = children(div11);
    			div9 = claim_element(div11_nodes, "DIV", { class: true });
    			var div9_nodes = children(div9);
    			claim_component(select1.$$.fragment, div9_nodes);
    			t13 = claim_space(div9_nodes);
    			if (if_block5) if_block5.l(div9_nodes);
    			div9_nodes.forEach(detach_dev);
    			t14 = claim_space(div11_nodes);
    			div10 = claim_element(div11_nodes, "DIV", { class: true });
    			var div10_nodes = children(div10);
    			claim_component(select2.$$.fragment, div10_nodes);
    			t15 = claim_space(div10_nodes);
    			if (if_block6) if_block6.l(div10_nodes);
    			div10_nodes.forEach(detach_dev);
    			div11_nodes.forEach(detach_dev);
    			t16 = claim_space(form_nodes);
    			div13 = claim_element(form_nodes, "DIV", { class: true });
    			var div13_nodes = children(div13);
    			div12 = claim_element(div13_nodes, "DIV", { class: true });
    			var div12_nodes = children(div12);
    			button0 = claim_element(div12_nodes, "BUTTON", { class: true, type: true });
    			var button0_nodes = children(button0);
    			t17 = claim_text(button0_nodes, "Add");
    			button0_nodes.forEach(detach_dev);
    			t18 = claim_space(div12_nodes);
    			button1 = claim_element(div12_nodes, "BUTTON", { class: true, type: true });
    			var button1_nodes = children(button1);
    			t19 = claim_text(button1_nodes, "Cancel");
    			button1_nodes.forEach(detach_dev);
    			div12_nodes.forEach(detach_dev);
    			div13_nodes.forEach(detach_dev);
    			form_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(h2, "class", "text-2xl my-6 font-semibold leading-tight");
    			add_location(h2, file$e, 128, 4, 3420);
    			add_location(div0, file$e, 127, 2, 3409);
    			attr_dev(input0, "class", "appearance-none block w-full text-gray-900 border\r\n        border-black-900 rounded py-3 px-4 leading-tight focus:outline-none\r\n        focus:bg-white focus:border-blue-600");
    			attr_dev(input0, "type", "text");
    			attr_dev(input0, "placeholder", "Client Name");
    			add_location(input0, file$e, 132, 6, 3600);
    			attr_dev(div1, "class", "w-full md:w-2/5 px-3 mb-6 md:mb-0");
    			add_location(div1, file$e, 131, 4, 3545);
    			attr_dev(input1, "class", "appearance-none block text-gray-900 border border-black-900\r\n        rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white\r\n        focus:border-gray-500 w-full");
    			attr_dev(input1, "type", "text");
    			attr_dev(input1, "placeholder", "Email Address");
    			add_location(input1, file$e, 145, 6, 4163);
    			attr_dev(div2, "class", "w-full md:w-3/5 px-3 mb-6 md:mb-0");
    			add_location(div2, file$e, 144, 4, 4108);
    			attr_dev(div3, "class", "flex flex-wrap -mx-3 mb-6");
    			add_location(div3, file$e, 130, 2, 3500);
    			attr_dev(input2, "class", "appearance-none block w-full text-gray-900 border\r\n        border-black-900 rounded py-3 px-4 leading-tight focus:outline-none\r\n        focus:bg-white focus:border-blue-600");
    			attr_dev(input2, "type", "text");
    			attr_dev(input2, "placeholder", "(XXX) XXX-XXXX");
    			add_location(input2, file$e, 163, 6, 4797);
    			attr_dev(div4, "class", "w-full md:w-3/5 px-3 mb-6 md:mb-0");
    			add_location(div4, file$e, 162, 4, 4742);
    			attr_dev(div5, "class", "w-full md:w-2/5 px-3 mb-6 md:mb-0");
    			add_location(div5, file$e, 175, 4, 5288);
    			attr_dev(div6, "class", "flex flex-wrap -mx-3 mb-6");
    			add_location(div6, file$e, 161, 2, 4697);
    			attr_dev(input3, "class", "appearance-none block w-full text-gray-900 border\r\n        border-black-900 rounded py-3 px-4 leading-tight focus:outline-none\r\n        focus:bg-white focus:border-blue-600");
    			attr_dev(input3, "type", "text");
    			attr_dev(input3, "placeholder", "Street Address, City, Zipcode, State");
    			add_location(input3, file$e, 189, 6, 5814);
    			attr_dev(div7, "class", "w-full px-3 mb-6 md:mb-0");
    			add_location(div7, file$e, 188, 4, 5768);
    			attr_dev(div8, "class", "flex flex-wrap -mx-3 mb-6");
    			add_location(div8, file$e, 187, 2, 5723);
    			attr_dev(div9, "class", "w-full md:w-1/2 px-3 mb-6 md:mb-0");
    			add_location(div9, file$e, 204, 4, 6390);
    			attr_dev(div10, "class", "w-full md:w-1/2 px-3 mb-6 md:mb-0");
    			add_location(div10, file$e, 214, 4, 6789);
    			attr_dev(div11, "class", "flex flex-wrap -mx-3 mb-6");
    			add_location(div11, file$e, 203, 2, 6345);
    			attr_dev(button0, "class", "text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold\r\n        py-2 px-4 rounded-l shadow");
    			attr_dev(button0, "type", "button");
    			add_location(button0, file$e, 230, 6, 7361);
    			attr_dev(button1, "class", "text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold\r\n        py-2 px-4 rounded-r shadow");
    			attr_dev(button1, "type", "button");
    			add_location(button1, file$e, 237, 6, 7578);
    			attr_dev(div12, "class", "mt-2 px-2 xs:mt-0 items-center");
    			add_location(div12, file$e, 229, 4, 7309);
    			attr_dev(div13, "class", "px-5 py-5 bg-white border-t flex flex-col xs:flex-row items-center\r\n    xs:justify-between ");
    			add_location(div13, file$e, 226, 2, 7193);
    			attr_dev(form, "class", "container mx-auto my-48 w-full max-w-lg");
    			add_location(form, file$e, 126, 0, 3351);
    		},
    		m: function mount(target, anchor) {
    			info.block.m(target, info.anchor = anchor);
    			info.mount = () => t0.parentNode;
    			info.anchor = t0;
    			insert_dev(target, t0, anchor);
    			insert_dev(target, form, anchor);
    			append_dev(form, div0);
    			append_dev(div0, h2);
    			append_dev(h2, t1);
    			append_dev(form, t2);
    			append_dev(form, div3);
    			append_dev(div3, div1);
    			append_dev(div1, input0);
    			set_input_value(input0, /*clientName*/ ctx[0]);
    			append_dev(div1, t3);
    			if (if_block0) if_block0.m(div1, null);
    			append_dev(div3, t4);
    			append_dev(div3, div2);
    			append_dev(div2, input1);
    			set_input_value(input1, /*email*/ ctx[1]);
    			append_dev(div2, t5);
    			if (if_block1) if_block1.m(div2, null);
    			append_dev(form, t6);
    			append_dev(form, div6);
    			append_dev(div6, div4);
    			append_dev(div4, input2);
    			set_input_value(input2, /*phone*/ ctx[2]);
    			append_dev(div4, t7);
    			if (if_block2) if_block2.m(div4, null);
    			append_dev(div6, t8);
    			append_dev(div6, div5);
    			mount_component(select0, div5, null);
    			append_dev(div5, t9);
    			if (if_block3) if_block3.m(div5, null);
    			append_dev(form, t10);
    			append_dev(form, div8);
    			append_dev(div8, div7);
    			append_dev(div7, input3);
    			set_input_value(input3, /*address*/ ctx[3]);
    			append_dev(div7, t11);
    			if (if_block4) if_block4.m(div7, null);
    			append_dev(form, t12);
    			append_dev(form, div11);
    			append_dev(div11, div9);
    			mount_component(select1, div9, null);
    			append_dev(div9, t13);
    			if (if_block5) if_block5.m(div9, null);
    			append_dev(div11, t14);
    			append_dev(div11, div10);
    			mount_component(select2, div10, null);
    			append_dev(div10, t15);
    			if (if_block6) if_block6.m(div10, null);
    			append_dev(form, t16);
    			append_dev(form, div13);
    			append_dev(div13, div12);
    			append_dev(div12, button0);
    			append_dev(button0, t17);
    			append_dev(div12, t18);
    			append_dev(div12, button1);
    			append_dev(button1, t19);
    			current = true;

    			if (!mounted) {
    				dispose = [
    					listen_dev(window, "keydown", /*handleKeydown*/ ctx[28], false, false, false),
    					listen_dev(input0, "input", /*input0_input_handler*/ ctx[35]),
    					listen_dev(input0, "focus", /*focus_handler*/ ctx[36], false, false, false),
    					listen_dev(input1, "input", /*input1_input_handler*/ ctx[37]),
    					listen_dev(input1, "focus", /*focus_handler_1*/ ctx[38], false, false, false),
    					listen_dev(input2, "input", /*input2_input_handler*/ ctx[39]),
    					listen_dev(input2, "focus", /*focus_handler_2*/ ctx[40], false, false, false),
    					listen_dev(input3, "input", /*input3_input_handler*/ ctx[43]),
    					listen_dev(input3, "focus", /*focus_handler_4*/ ctx[44], false, false, false),
    					listen_dev(
    						button0,
    						"click",
    						function () {
    							if (is_function(/*submit*/ ctx[7])) /*submit*/ ctx[7].apply(this, arguments);
    						},
    						false,
    						false,
    						false
    					),
    					listen_dev(
    						button1,
    						"click",
    						function () {
    							if (is_function(/*cancel*/ ctx[8])) /*cancel*/ ctx[8].apply(this, arguments);
    						},
    						false,
    						false,
    						false
    					)
    				];

    				mounted = true;
    			}
    		},
    		p: function update(new_ctx, dirty) {
    			ctx = new_ctx;
    			info.ctx = ctx;
    			dirty[0] & /*allPromises*/ 8192 && promise !== (promise = /*allPromises*/ ctx[13]) && handle_promise(promise, info);
    			if (!current || dirty[0] & /*title*/ 512) set_data_dev(t1, /*title*/ ctx[9]);

    			if (dirty[0] & /*clientName*/ 1 && input0.value !== /*clientName*/ ctx[0]) {
    				set_input_value(input0, /*clientName*/ ctx[0]);
    			}

    			if (/*isClientNameDirty*/ ctx[14] && /*isClientNameEmpty*/ ctx[21]) {
    				if (if_block0) ; else {
    					if_block0 = create_if_block_6(ctx);
    					if_block0.c();
    					if_block0.m(div1, null);
    				}
    			} else if (if_block0) {
    				if_block0.d(1);
    				if_block0 = null;
    			}

    			if (dirty[0] & /*email*/ 2 && input1.value !== /*email*/ ctx[1]) {
    				set_input_value(input1, /*email*/ ctx[1]);
    			}

    			if (/*isEmailDirty*/ ctx[15] && /*isEmailInvalid*/ ctx[22]) {
    				if (if_block1) ; else {
    					if_block1 = create_if_block_5$1(ctx);
    					if_block1.c();
    					if_block1.m(div2, null);
    				}
    			} else if (if_block1) {
    				if_block1.d(1);
    				if_block1 = null;
    			}

    			if (dirty[0] & /*phone*/ 4 && input2.value !== /*phone*/ ctx[2]) {
    				set_input_value(input2, /*phone*/ ctx[2]);
    			}

    			if (/*isPhoneDirty*/ ctx[16] && /*isPhoneEmpty*/ ctx[23]) {
    				if (if_block2) ; else {
    					if_block2 = create_if_block_4$2(ctx);
    					if_block2.c();
    					if_block2.m(div4, null);
    				}
    			} else if (if_block2) {
    				if_block2.d(1);
    				if_block2 = null;
    			}

    			const select0_changes = {};
    			if (dirty[0] & /*payMethodData*/ 4096) select0_changes.items = /*payMethodData*/ ctx[12];

    			if (!updating_selectedItemId && dirty[0] & /*selectedPaymentMethod*/ 16) {
    				updating_selectedItemId = true;
    				select0_changes.selectedItemId = /*selectedPaymentMethod*/ ctx[4];
    				add_flush_callback(() => updating_selectedItemId = false);
    			}

    			select0.$set(select0_changes);

    			if (/*isPaymentMethodDirty*/ ctx[18] && /*isPaymentMethodEmpty*/ ctx[25]) {
    				if (if_block3) ; else {
    					if_block3 = create_if_block_3$2(ctx);
    					if_block3.c();
    					if_block3.m(div5, null);
    				}
    			} else if (if_block3) {
    				if_block3.d(1);
    				if_block3 = null;
    			}

    			if (dirty[0] & /*address*/ 8 && input3.value !== /*address*/ ctx[3]) {
    				set_input_value(input3, /*address*/ ctx[3]);
    			}

    			if (/*isAddressDirty*/ ctx[17] && /*isAddressEmpty*/ ctx[24]) {
    				if (if_block4) ; else {
    					if_block4 = create_if_block_2$2(ctx);
    					if_block4.c();
    					if_block4.m(div7, null);
    				}
    			} else if (if_block4) {
    				if_block4.d(1);
    				if_block4 = null;
    			}

    			const select1_changes = {};
    			if (dirty[0] & /*employeesData*/ 1024) select1_changes.items = /*employeesData*/ ctx[10];

    			if (!updating_selectedItemId_1 && dirty[0] & /*selectedEmployee*/ 64) {
    				updating_selectedItemId_1 = true;
    				select1_changes.selectedItemId = /*selectedEmployee*/ ctx[6];
    				add_flush_callback(() => updating_selectedItemId_1 = false);
    			}

    			select1.$set(select1_changes);

    			if (/*isEmployeeDirty*/ ctx[20] && /*isEmployeeEmpty*/ ctx[27]) {
    				if (if_block5) ; else {
    					if_block5 = create_if_block_1$3(ctx);
    					if_block5.c();
    					if_block5.m(div9, null);
    				}
    			} else if (if_block5) {
    				if_block5.d(1);
    				if_block5 = null;
    			}

    			const select2_changes = {};
    			if (dirty[0] & /*companiesData*/ 2048) select2_changes.items = /*companiesData*/ ctx[11];

    			if (!updating_selectedItemId_2 && dirty[0] & /*selectedCompany*/ 32) {
    				updating_selectedItemId_2 = true;
    				select2_changes.selectedItemId = /*selectedCompany*/ ctx[5];
    				add_flush_callback(() => updating_selectedItemId_2 = false);
    			}

    			select2.$set(select2_changes);

    			if (/*isCompanyDirty*/ ctx[19] && /*isCompanyEmpty*/ ctx[26]) {
    				if (if_block6) ; else {
    					if_block6 = create_if_block$5(ctx);
    					if_block6.c();
    					if_block6.m(div10, null);
    				}
    			} else if (if_block6) {
    				if_block6.d(1);
    				if_block6 = null;
    			}
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(info.block);
    			transition_in(select0.$$.fragment, local);
    			transition_in(select1.$$.fragment, local);
    			transition_in(select2.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			for (let i = 0; i < 3; i += 1) {
    				const block = info.blocks[i];
    				transition_out(block);
    			}

    			transition_out(select0.$$.fragment, local);
    			transition_out(select1.$$.fragment, local);
    			transition_out(select2.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			info.block.d(detaching);
    			info.token = null;
    			info = null;
    			if (detaching) detach_dev(t0);
    			if (detaching) detach_dev(form);
    			if (if_block0) if_block0.d();
    			if (if_block1) if_block1.d();
    			if (if_block2) if_block2.d();
    			destroy_component(select0);
    			if (if_block3) if_block3.d();
    			if (if_block4) if_block4.d();
    			destroy_component(select1);
    			if (if_block5) if_block5.d();
    			destroy_component(select2);
    			if (if_block6) if_block6.d();
    			mounted = false;
    			run_all(dispose);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$i.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function validateEmail(value) {
    	return value && !!value.match(/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/) || false;
    }

    function instance$i($$self, $$props, $$invalidate) {
    	let { submit } = $$props;
    	let { cancel = () => $$invalidate(29, showForm = false) } = $$props;
    	let { showForm = false } = $$props;
    	let { title = "Form" } = $$props;
    	let { clientName = "" } = $$props;
    	let { email = "" } = $$props;
    	let { phone = "" } = $$props;
    	let { address = "" } = $$props;
    	let { selectedPaymentMethod } = $$props;
    	let { selectedCompany } = $$props;
    	let { selectedEmployee } = $$props;
    	let isMounted;
    	let clientsData;
    	let vendorsData;
    	let employeesData;
    	let companiesData;
    	let payMethodData;
    	let allPromises;
    	let { isFormInvalid } = $$props;
    	let isClientNameDirty = false;
    	let isEmailDirty = false;
    	let isPhoneDirty = false;
    	let isAddressDirty = false;
    	let isPaymentMethodDirty = false;
    	let isCompanyDirty = false;
    	let isEmployeeDirty = false;

    	// end form validation
    	const fetchData = () => {
    		if (isMounted) {
    			let fetchClients = getData("http://localhost/doc-api/entity/read/client");
    			let fetchVendors = getData("http://localhost/doc-api/entity/read/vendor");
    			let fetchEmployees = getData("http://localhost/doc-api/entity/read/employee");
    			let fetchCompanies = getData("http://localhost/doc-api/entity/read/company");
    			let fetchPayMethods = getData("http://localhost/doc-api/entity/read/paym");

    			$$invalidate(13, allPromises = Promise.all([
    				fetchClients,
    				fetchVendors,
    				fetchEmployees,
    				fetchCompanies,
    				fetchPayMethods
    			]));

    			(async function () {
    				clientsData = await fetchClients;
    				vendorsData = await fetchVendors;
    				$$invalidate(10, employeesData = await fetchEmployees);
    				$$invalidate(11, companiesData = await fetchCompanies);
    				$$invalidate(12, payMethodData = await fetchPayMethods);
    			})();
    		}
    	};

    	const handleKeydown = e => {
    		if (e.key === "Escape") {
    			cancel();
    		}
    	};

    	onMount(() => {
    		isMounted = true;
    		fetchData();
    	});

    	onDestroy(() => {
    		isMounted = false;
    	});

    	const writable_props = [
    		"submit",
    		"cancel",
    		"showForm",
    		"title",
    		"clientName",
    		"email",
    		"phone",
    		"address",
    		"selectedPaymentMethod",
    		"selectedCompany",
    		"selectedEmployee",
    		"isFormInvalid"
    	];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console.warn(`<ClientForm> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("ClientForm", $$slots, []);

    	function input0_input_handler() {
    		clientName = this.value;
    		$$invalidate(0, clientName);
    	}

    	const focus_handler = () => $$invalidate(14, isClientNameDirty = true);

    	function input1_input_handler() {
    		email = this.value;
    		$$invalidate(1, email);
    	}

    	const focus_handler_1 = () => $$invalidate(15, isEmailDirty = true);

    	function input2_input_handler() {
    		phone = this.value;
    		$$invalidate(2, phone);
    	}

    	const focus_handler_2 = () => $$invalidate(16, isPhoneDirty = true);

    	function select0_selectedItemId_binding(value) {
    		selectedPaymentMethod = value;
    		$$invalidate(4, selectedPaymentMethod);
    	}

    	const focus_handler_3 = () => $$invalidate(18, isPaymentMethodDirty = true);

    	function input3_input_handler() {
    		address = this.value;
    		$$invalidate(3, address);
    	}

    	const focus_handler_4 = () => $$invalidate(17, isAddressDirty = true);

    	function select1_selectedItemId_binding(value) {
    		selectedEmployee = value;
    		$$invalidate(6, selectedEmployee);
    	}

    	const focus_handler_5 = () => $$invalidate(20, isEmployeeDirty = true);

    	function select2_selectedItemId_binding(value) {
    		selectedCompany = value;
    		$$invalidate(5, selectedCompany);
    	}

    	const focus_handler_6 = () => $$invalidate(19, isCompanyDirty = true);

    	$$self.$set = $$props => {
    		if ("submit" in $$props) $$invalidate(7, submit = $$props.submit);
    		if ("cancel" in $$props) $$invalidate(8, cancel = $$props.cancel);
    		if ("showForm" in $$props) $$invalidate(29, showForm = $$props.showForm);
    		if ("title" in $$props) $$invalidate(9, title = $$props.title);
    		if ("clientName" in $$props) $$invalidate(0, clientName = $$props.clientName);
    		if ("email" in $$props) $$invalidate(1, email = $$props.email);
    		if ("phone" in $$props) $$invalidate(2, phone = $$props.phone);
    		if ("address" in $$props) $$invalidate(3, address = $$props.address);
    		if ("selectedPaymentMethod" in $$props) $$invalidate(4, selectedPaymentMethod = $$props.selectedPaymentMethod);
    		if ("selectedCompany" in $$props) $$invalidate(5, selectedCompany = $$props.selectedCompany);
    		if ("selectedEmployee" in $$props) $$invalidate(6, selectedEmployee = $$props.selectedEmployee);
    		if ("isFormInvalid" in $$props) $$invalidate(30, isFormInvalid = $$props.isFormInvalid);
    	};

    	$$self.$capture_state = () => ({
    		onMount,
    		onDestroy,
    		getData,
    		Spinner,
    		Select,
    		Checkbox,
    		submit,
    		cancel,
    		showForm,
    		title,
    		clientName,
    		email,
    		phone,
    		address,
    		selectedPaymentMethod,
    		selectedCompany,
    		selectedEmployee,
    		isMounted,
    		clientsData,
    		vendorsData,
    		employeesData,
    		companiesData,
    		payMethodData,
    		allPromises,
    		isFormInvalid,
    		isClientNameDirty,
    		isEmailDirty,
    		isPhoneDirty,
    		isAddressDirty,
    		isPaymentMethodDirty,
    		isCompanyDirty,
    		isEmployeeDirty,
    		validateEmail,
    		fetchData,
    		handleKeydown,
    		isClientNameEmpty,
    		isEmailInvalid,
    		isPhoneEmpty,
    		isAddressEmpty,
    		isPaymentMethodEmpty,
    		isCompanyEmpty,
    		isEmployeeEmpty
    	});

    	$$self.$inject_state = $$props => {
    		if ("submit" in $$props) $$invalidate(7, submit = $$props.submit);
    		if ("cancel" in $$props) $$invalidate(8, cancel = $$props.cancel);
    		if ("showForm" in $$props) $$invalidate(29, showForm = $$props.showForm);
    		if ("title" in $$props) $$invalidate(9, title = $$props.title);
    		if ("clientName" in $$props) $$invalidate(0, clientName = $$props.clientName);
    		if ("email" in $$props) $$invalidate(1, email = $$props.email);
    		if ("phone" in $$props) $$invalidate(2, phone = $$props.phone);
    		if ("address" in $$props) $$invalidate(3, address = $$props.address);
    		if ("selectedPaymentMethod" in $$props) $$invalidate(4, selectedPaymentMethod = $$props.selectedPaymentMethod);
    		if ("selectedCompany" in $$props) $$invalidate(5, selectedCompany = $$props.selectedCompany);
    		if ("selectedEmployee" in $$props) $$invalidate(6, selectedEmployee = $$props.selectedEmployee);
    		if ("isMounted" in $$props) isMounted = $$props.isMounted;
    		if ("clientsData" in $$props) clientsData = $$props.clientsData;
    		if ("vendorsData" in $$props) vendorsData = $$props.vendorsData;
    		if ("employeesData" in $$props) $$invalidate(10, employeesData = $$props.employeesData);
    		if ("companiesData" in $$props) $$invalidate(11, companiesData = $$props.companiesData);
    		if ("payMethodData" in $$props) $$invalidate(12, payMethodData = $$props.payMethodData);
    		if ("allPromises" in $$props) $$invalidate(13, allPromises = $$props.allPromises);
    		if ("isFormInvalid" in $$props) $$invalidate(30, isFormInvalid = $$props.isFormInvalid);
    		if ("isClientNameDirty" in $$props) $$invalidate(14, isClientNameDirty = $$props.isClientNameDirty);
    		if ("isEmailDirty" in $$props) $$invalidate(15, isEmailDirty = $$props.isEmailDirty);
    		if ("isPhoneDirty" in $$props) $$invalidate(16, isPhoneDirty = $$props.isPhoneDirty);
    		if ("isAddressDirty" in $$props) $$invalidate(17, isAddressDirty = $$props.isAddressDirty);
    		if ("isPaymentMethodDirty" in $$props) $$invalidate(18, isPaymentMethodDirty = $$props.isPaymentMethodDirty);
    		if ("isCompanyDirty" in $$props) $$invalidate(19, isCompanyDirty = $$props.isCompanyDirty);
    		if ("isEmployeeDirty" in $$props) $$invalidate(20, isEmployeeDirty = $$props.isEmployeeDirty);
    		if ("isClientNameEmpty" in $$props) $$invalidate(21, isClientNameEmpty = $$props.isClientNameEmpty);
    		if ("isEmailInvalid" in $$props) $$invalidate(22, isEmailInvalid = $$props.isEmailInvalid);
    		if ("isPhoneEmpty" in $$props) $$invalidate(23, isPhoneEmpty = $$props.isPhoneEmpty);
    		if ("isAddressEmpty" in $$props) $$invalidate(24, isAddressEmpty = $$props.isAddressEmpty);
    		if ("isPaymentMethodEmpty" in $$props) $$invalidate(25, isPaymentMethodEmpty = $$props.isPaymentMethodEmpty);
    		if ("isCompanyEmpty" in $$props) $$invalidate(26, isCompanyEmpty = $$props.isCompanyEmpty);
    		if ("isEmployeeEmpty" in $$props) $$invalidate(27, isEmployeeEmpty = $$props.isEmployeeEmpty);
    	};

    	let isClientNameEmpty;
    	let isEmailInvalid;
    	let isPhoneEmpty;
    	let isAddressEmpty;
    	let isPaymentMethodEmpty;
    	let isCompanyEmpty;
    	let isEmployeeEmpty;

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	$$self.$$.update = () => {
    		if ($$self.$$.dirty[0] & /*clientName*/ 1) {
    			 $$invalidate(21, isClientNameEmpty = clientName.length < 1 ? true : false);
    		}

    		if ($$self.$$.dirty[0] & /*email*/ 2) {
    			 $$invalidate(22, isEmailInvalid = !validateEmail(email));
    		}

    		if ($$self.$$.dirty[0] & /*phone*/ 4) {
    			 $$invalidate(23, isPhoneEmpty = phone.length < 1 ? true : false);
    		}

    		if ($$self.$$.dirty[0] & /*address*/ 8) {
    			 $$invalidate(24, isAddressEmpty = address.length < 1 ? true : false);
    		}

    		if ($$self.$$.dirty[0] & /*isPaymentMethodDirty, selectedPaymentMethod*/ 262160) {
    			 $$invalidate(25, isPaymentMethodEmpty = isPaymentMethodDirty && selectedPaymentMethod == null
    			? true
    			: false);
    		}

    		if ($$self.$$.dirty[0] & /*isCompanyDirty, selectedCompany*/ 524320) {
    			 $$invalidate(26, isCompanyEmpty = isCompanyDirty && selectedCompany == null ? true : false);
    		}

    		if ($$self.$$.dirty[0] & /*isEmployeeDirty, selectedEmployee*/ 1048640) {
    			 $$invalidate(27, isEmployeeEmpty = isEmployeeDirty && selectedEmployee == null
    			? true
    			: false);
    		}

    		if ($$self.$$.dirty[0] & /*isClientNameEmpty, isPhoneEmpty, isEmailInvalid, isAddressEmpty, isPaymentMethodEmpty, isCompanyEmpty, isEmployeeEmpty*/ 266338304) {
    			 $$invalidate(30, isFormInvalid = isClientNameEmpty || isPhoneEmpty || isEmailInvalid || isAddressEmpty || isPaymentMethodEmpty || isCompanyEmpty || isEmployeeEmpty);
    		}
    	};

    	return [
    		clientName,
    		email,
    		phone,
    		address,
    		selectedPaymentMethod,
    		selectedCompany,
    		selectedEmployee,
    		submit,
    		cancel,
    		title,
    		employeesData,
    		companiesData,
    		payMethodData,
    		allPromises,
    		isClientNameDirty,
    		isEmailDirty,
    		isPhoneDirty,
    		isAddressDirty,
    		isPaymentMethodDirty,
    		isCompanyDirty,
    		isEmployeeDirty,
    		isClientNameEmpty,
    		isEmailInvalid,
    		isPhoneEmpty,
    		isAddressEmpty,
    		isPaymentMethodEmpty,
    		isCompanyEmpty,
    		isEmployeeEmpty,
    		handleKeydown,
    		showForm,
    		isFormInvalid,
    		isMounted,
    		clientsData,
    		vendorsData,
    		fetchData,
    		input0_input_handler,
    		focus_handler,
    		input1_input_handler,
    		focus_handler_1,
    		input2_input_handler,
    		focus_handler_2,
    		select0_selectedItemId_binding,
    		focus_handler_3,
    		input3_input_handler,
    		focus_handler_4,
    		select1_selectedItemId_binding,
    		focus_handler_5,
    		select2_selectedItemId_binding,
    		focus_handler_6
    	];
    }

    class ClientForm extends SvelteComponentDev {
    	constructor(options) {
    		super(options);

    		init(
    			this,
    			options,
    			instance$i,
    			create_fragment$i,
    			safe_not_equal,
    			{
    				submit: 7,
    				cancel: 8,
    				showForm: 29,
    				title: 9,
    				clientName: 0,
    				email: 1,
    				phone: 2,
    				address: 3,
    				selectedPaymentMethod: 4,
    				selectedCompany: 5,
    				selectedEmployee: 6,
    				isFormInvalid: 30
    			},
    			[-1, -1]
    		);

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "ClientForm",
    			options,
    			id: create_fragment$i.name
    		});

    		const { ctx } = this.$$;
    		const props = options.props || {};

    		if (/*submit*/ ctx[7] === undefined && !("submit" in props)) {
    			console.warn("<ClientForm> was created without expected prop 'submit'");
    		}

    		if (/*selectedPaymentMethod*/ ctx[4] === undefined && !("selectedPaymentMethod" in props)) {
    			console.warn("<ClientForm> was created without expected prop 'selectedPaymentMethod'");
    		}

    		if (/*selectedCompany*/ ctx[5] === undefined && !("selectedCompany" in props)) {
    			console.warn("<ClientForm> was created without expected prop 'selectedCompany'");
    		}

    		if (/*selectedEmployee*/ ctx[6] === undefined && !("selectedEmployee" in props)) {
    			console.warn("<ClientForm> was created without expected prop 'selectedEmployee'");
    		}

    		if (/*isFormInvalid*/ ctx[30] === undefined && !("isFormInvalid" in props)) {
    			console.warn("<ClientForm> was created without expected prop 'isFormInvalid'");
    		}
    	}

    	get submit() {
    		throw new Error("<ClientForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set submit(value) {
    		throw new Error("<ClientForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get cancel() {
    		throw new Error("<ClientForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set cancel(value) {
    		throw new Error("<ClientForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get showForm() {
    		throw new Error("<ClientForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set showForm(value) {
    		throw new Error("<ClientForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get title() {
    		throw new Error("<ClientForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set title(value) {
    		throw new Error("<ClientForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get clientName() {
    		throw new Error("<ClientForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set clientName(value) {
    		throw new Error("<ClientForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get email() {
    		throw new Error("<ClientForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set email(value) {
    		throw new Error("<ClientForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get phone() {
    		throw new Error("<ClientForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set phone(value) {
    		throw new Error("<ClientForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get address() {
    		throw new Error("<ClientForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set address(value) {
    		throw new Error("<ClientForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get selectedPaymentMethod() {
    		throw new Error("<ClientForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set selectedPaymentMethod(value) {
    		throw new Error("<ClientForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get selectedCompany() {
    		throw new Error("<ClientForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set selectedCompany(value) {
    		throw new Error("<ClientForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get selectedEmployee() {
    		throw new Error("<ClientForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set selectedEmployee(value) {
    		throw new Error("<ClientForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get isFormInvalid() {
    		throw new Error("<ClientForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set isFormInvalid(value) {
    		throw new Error("<ClientForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}
    }

    const submitData = (postURL, body) => {
        (async () => {
            const response = await fetch(postURL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: JSON.stringify(body)
            });
        })();
    };

    var columns = [
      // Array of objects
      {
        label: "clientid", // Column name
        field: "clientid", // Field name from row
        numeric: true, // Affects sorting
        html: false, // Escapes output if false.
      },
      {
        label: "Name", // Column name
        field: "clientname", // Field name from row
        numeric: false, // Affects sorting
        html: false, // Escapes output if false.
      },
      {
        label: "Phone", // Column name
        field: "phone", // Field name from row
        numeric: false, // Affects sorting
        html: false, // Escapes output if false.
      },
      {
        label: "Email", // Column name
        field: "email", // Field name from row
        numeric: false, // Affects sorting
        html: false, // Escapes output if false.
      },
      {
        label: "Employee",
        field: "employeename",
        numeric: false,
        html: false,
      },
      {
        label: "Action",
        field: function (data) {
          return (
            '<div class="py-2">' +
            '<Button name="editClientBtn" class="text-sm mr-2 shadow bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded">Edit</Button>' +
            '<Button name="deleteClientBtn" class="text-sm mr-2 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 shadow rounded">Delete</Button>' +
            "</div>"
          );
        },
        numeric: false,
        html: true,
      },
      {
        label: "Invoice",
        field: function (data) {
          return (
            '<div class="py-2">' +
            '<Button name="invoiceClientBtn" class="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 shadow rounded">Invoice</Button>' +
            "</div>"
          );
        },
        numeric: false,
        html: true,
      },
    ];

    /* src\routes\Clients.svelte generated by Svelte v3.23.0 */
    const file$f = "src\\routes\\Clients.svelte";

    // (1:0) <script>    import { onMount, onDestroy }
    function create_catch_block$1(ctx) {
    	const block = {
    		c: noop,
    		l: noop,
    		m: noop,
    		i: noop,
    		o: noop,
    		d: noop
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_catch_block$1.name,
    		type: "catch",
    		source: "(1:0) <script>    import { onMount, onDestroy }",
    		ctx
    	});

    	return block;
    }

    // (1:0) <script>    import { onMount, onDestroy }
    function create_then_block$1(ctx) {
    	const block = {
    		c: noop,
    		l: noop,
    		m: noop,
    		i: noop,
    		o: noop,
    		d: noop
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_then_block$1.name,
    		type: "then",
    		source: "(1:0) <script>    import { onMount, onDestroy }",
    		ctx
    	});

    	return block;
    }

    // (128:23)       <Spinner />    {/await}
    function create_pending_block$1(ctx) {
    	let current;
    	const spinner = new Spinner({ $$inline: true });

    	const block = {
    		c: function create() {
    			create_component(spinner.$$.fragment);
    		},
    		l: function claim(nodes) {
    			claim_component(spinner.$$.fragment, nodes);
    		},
    		m: function mount(target, anchor) {
    			mount_component(spinner, target, anchor);
    			current = true;
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(spinner.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(spinner.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			destroy_component(spinner, detaching);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_pending_block$1.name,
    		type: "pending",
    		source: "(128:23)       <Spinner />    {/await}",
    		ctx
    	});

    	return block;
    }

    // (150:2) {:else}
    function create_else_block$2(ctx) {
    	let div;
    	let updating_clientName;
    	let updating_email;
    	let updating_phone;
    	let updating_address;
    	let updating_selectedPaymentMethod;
    	let updating_selectedCompany;
    	let updating_selectedEmployee;
    	let updating_isFormInvalid;
    	let updating_showForm;
    	let current;

    	function form_clientName_binding(value) {
    		/*form_clientName_binding*/ ctx[24].call(null, value);
    	}

    	function form_email_binding(value) {
    		/*form_email_binding*/ ctx[25].call(null, value);
    	}

    	function form_phone_binding(value) {
    		/*form_phone_binding*/ ctx[26].call(null, value);
    	}

    	function form_address_binding(value) {
    		/*form_address_binding*/ ctx[27].call(null, value);
    	}

    	function form_selectedPaymentMethod_binding(value) {
    		/*form_selectedPaymentMethod_binding*/ ctx[28].call(null, value);
    	}

    	function form_selectedCompany_binding(value) {
    		/*form_selectedCompany_binding*/ ctx[29].call(null, value);
    	}

    	function form_selectedEmployee_binding(value) {
    		/*form_selectedEmployee_binding*/ ctx[30].call(null, value);
    	}

    	function form_isFormInvalid_binding(value) {
    		/*form_isFormInvalid_binding*/ ctx[31].call(null, value);
    	}

    	function form_showForm_binding(value) {
    		/*form_showForm_binding*/ ctx[32].call(null, value);
    	}

    	let form_props = {
    		submit: /*submit*/ ctx[15],
    		title: /*formTitle*/ ctx[10]
    	};

    	if (/*clientName*/ ctx[1] !== void 0) {
    		form_props.clientName = /*clientName*/ ctx[1];
    	}

    	if (/*email*/ ctx[2] !== void 0) {
    		form_props.email = /*email*/ ctx[2];
    	}

    	if (/*phone*/ ctx[3] !== void 0) {
    		form_props.phone = /*phone*/ ctx[3];
    	}

    	if (/*address*/ ctx[4] !== void 0) {
    		form_props.address = /*address*/ ctx[4];
    	}

    	if (/*selectedPaymentMethod*/ ctx[5] !== void 0) {
    		form_props.selectedPaymentMethod = /*selectedPaymentMethod*/ ctx[5];
    	}

    	if (/*selectedCompany*/ ctx[6] !== void 0) {
    		form_props.selectedCompany = /*selectedCompany*/ ctx[6];
    	}

    	if (/*selectedEmployee*/ ctx[7] !== void 0) {
    		form_props.selectedEmployee = /*selectedEmployee*/ ctx[7];
    	}

    	if (/*isFormInvalid*/ ctx[11] !== void 0) {
    		form_props.isFormInvalid = /*isFormInvalid*/ ctx[11];
    	}

    	if (/*showForm*/ ctx[0] !== void 0) {
    		form_props.showForm = /*showForm*/ ctx[0];
    	}

    	const form = new ClientForm({ props: form_props, $$inline: true });
    	binding_callbacks.push(() => bind(form, "clientName", form_clientName_binding));
    	binding_callbacks.push(() => bind(form, "email", form_email_binding));
    	binding_callbacks.push(() => bind(form, "phone", form_phone_binding));
    	binding_callbacks.push(() => bind(form, "address", form_address_binding));
    	binding_callbacks.push(() => bind(form, "selectedPaymentMethod", form_selectedPaymentMethod_binding));
    	binding_callbacks.push(() => bind(form, "selectedCompany", form_selectedCompany_binding));
    	binding_callbacks.push(() => bind(form, "selectedEmployee", form_selectedEmployee_binding));
    	binding_callbacks.push(() => bind(form, "isFormInvalid", form_isFormInvalid_binding));
    	binding_callbacks.push(() => bind(form, "showForm", form_showForm_binding));

    	const block = {
    		c: function create() {
    			div = element("div");
    			create_component(form.$$.fragment);
    			this.h();
    		},
    		l: function claim(nodes) {
    			div = claim_element(nodes, "DIV", {});
    			var div_nodes = children(div);
    			claim_component(form.$$.fragment, div_nodes);
    			div_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			add_location(div, file$f, 150, 4, 3636);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div, anchor);
    			mount_component(form, div, null);
    			current = true;
    		},
    		p: function update(ctx, dirty) {
    			const form_changes = {};
    			if (dirty[0] & /*formTitle*/ 1024) form_changes.title = /*formTitle*/ ctx[10];

    			if (!updating_clientName && dirty[0] & /*clientName*/ 2) {
    				updating_clientName = true;
    				form_changes.clientName = /*clientName*/ ctx[1];
    				add_flush_callback(() => updating_clientName = false);
    			}

    			if (!updating_email && dirty[0] & /*email*/ 4) {
    				updating_email = true;
    				form_changes.email = /*email*/ ctx[2];
    				add_flush_callback(() => updating_email = false);
    			}

    			if (!updating_phone && dirty[0] & /*phone*/ 8) {
    				updating_phone = true;
    				form_changes.phone = /*phone*/ ctx[3];
    				add_flush_callback(() => updating_phone = false);
    			}

    			if (!updating_address && dirty[0] & /*address*/ 16) {
    				updating_address = true;
    				form_changes.address = /*address*/ ctx[4];
    				add_flush_callback(() => updating_address = false);
    			}

    			if (!updating_selectedPaymentMethod && dirty[0] & /*selectedPaymentMethod*/ 32) {
    				updating_selectedPaymentMethod = true;
    				form_changes.selectedPaymentMethod = /*selectedPaymentMethod*/ ctx[5];
    				add_flush_callback(() => updating_selectedPaymentMethod = false);
    			}

    			if (!updating_selectedCompany && dirty[0] & /*selectedCompany*/ 64) {
    				updating_selectedCompany = true;
    				form_changes.selectedCompany = /*selectedCompany*/ ctx[6];
    				add_flush_callback(() => updating_selectedCompany = false);
    			}

    			if (!updating_selectedEmployee && dirty[0] & /*selectedEmployee*/ 128) {
    				updating_selectedEmployee = true;
    				form_changes.selectedEmployee = /*selectedEmployee*/ ctx[7];
    				add_flush_callback(() => updating_selectedEmployee = false);
    			}

    			if (!updating_isFormInvalid && dirty[0] & /*isFormInvalid*/ 2048) {
    				updating_isFormInvalid = true;
    				form_changes.isFormInvalid = /*isFormInvalid*/ ctx[11];
    				add_flush_callback(() => updating_isFormInvalid = false);
    			}

    			if (!updating_showForm && dirty[0] & /*showForm*/ 1) {
    				updating_showForm = true;
    				form_changes.showForm = /*showForm*/ ctx[0];
    				add_flush_callback(() => updating_showForm = false);
    			}

    			form.$set(form_changes);
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(form.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(form.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div);
    			destroy_component(form);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_else_block$2.name,
    		type: "else",
    		source: "(150:2) {:else}",
    		ctx
    	});

    	return block;
    }

    // (132:2) {#if !showForm}
    function create_if_block$6(ctx) {
    	let div;
    	let div_transition;
    	let current;

    	const datatable = new DataTable({
    			props: {
    				rows: /*clientsData*/ ctx[9],
    				title: "Clients",
    				columns,
    				process: "local",
    				printable: /*printable*/ ctx[12],
    				exportable: /*exportable*/ ctx[13],
    				$$slots: { default: [create_default_slot$6] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	datatable.$on("row-click", /*handleRowClick*/ ctx[16]);

    	const block = {
    		c: function create() {
    			div = element("div");
    			create_component(datatable.$$.fragment);
    			this.h();
    		},
    		l: function claim(nodes) {
    			div = claim_element(nodes, "DIV", {});
    			var div_nodes = children(div);
    			claim_component(datatable.$$.fragment, div_nodes);
    			div_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			add_location(div, file$f, 132, 4, 3117);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div, anchor);
    			mount_component(datatable, div, null);
    			current = true;
    		},
    		p: function update(ctx, dirty) {
    			const datatable_changes = {};
    			if (dirty[0] & /*clientsData*/ 512) datatable_changes.rows = /*clientsData*/ ctx[9];

    			if (dirty[1] & /*$$scope*/ 4) {
    				datatable_changes.$$scope = { dirty, ctx };
    			}

    			datatable.$set(datatable_changes);
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(datatable.$$.fragment, local);

    			add_render_callback(() => {
    				if (!div_transition) div_transition = create_bidirectional_transition(div, slide, { duration: 100 }, true);
    				div_transition.run(1);
    			});

    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(datatable.$$.fragment, local);
    			if (!div_transition) div_transition = create_bidirectional_transition(div, slide, { duration: 100 }, false);
    			div_transition.run(0);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div);
    			destroy_component(datatable);
    			if (detaching && div_transition) div_transition.end();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block$6.name,
    		type: "if",
    		source: "(132:2) {#if !showForm}",
    		ctx
    	});

    	return block;
    }

    // (134:6) <Datatable          rows="{clientsData}"          title="Clients"          {columns}          process="local"          {printable}          {exportable}          on:row-click="{handleRowClick}">
    function create_default_slot$6(ctx) {
    	let button;
    	let t;
    	let mounted;
    	let dispose;

    	const block = {
    		c: function create() {
    			button = element("button");
    			t = text("Add new client");
    			this.h();
    		},
    		l: function claim(nodes) {
    			button = claim_element(nodes, "BUTTON", { class: true });
    			var button_nodes = children(button);
    			t = claim_text(button_nodes, "Add new client");
    			button_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(button, "class", "text-sm bg-gray-300 hover:bg-gray-400 text-gray-800\r\n          font-semibold shadow py-2 px-4 rounded");
    			add_location(button, file$f, 141, 8, 3373);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, button, anchor);
    			append_dev(button, t);

    			if (!mounted) {
    				dispose = listen_dev(button, "click", /*handleNewClient*/ ctx[17], false, false, false);
    				mounted = true;
    			}
    		},
    		p: noop,
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(button);
    			mounted = false;
    			dispose();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot$6.name,
    		type: "slot",
    		source: "(134:6) <Datatable          rows=\\\"{clientsData}\\\"          title=\\\"Clients\\\"          {columns}          process=\\\"local\\\"          {printable}          {exportable}          on:row-click=\\\"{handleRowClick}\\\">",
    		ctx
    	});

    	return block;
    }

    function create_fragment$j(ctx) {
    	let t0;
    	let div;
    	let promise;
    	let t1;
    	let current_block_type_index;
    	let if_block;
    	let current;
    	let mounted;
    	let dispose;
    	const tailwindcss = new Tailwindcss({ $$inline: true });

    	let info = {
    		ctx,
    		current: null,
    		token: null,
    		pending: create_pending_block$1,
    		then: create_then_block$1,
    		catch: create_catch_block$1,
    		blocks: [,,,]
    	};

    	handle_promise(promise = /*fetchClients*/ ctx[8], info);
    	const if_block_creators = [create_if_block$6, create_else_block$2];
    	const if_blocks = [];

    	function select_block_type(ctx, dirty) {
    		if (!/*showForm*/ ctx[0]) return 0;
    		return 1;
    	}

    	current_block_type_index = select_block_type(ctx);
    	if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);

    	const block = {
    		c: function create() {
    			create_component(tailwindcss.$$.fragment);
    			t0 = space();
    			div = element("div");
    			info.block.c();
    			t1 = space();
    			if_block.c();
    			this.h();
    		},
    		l: function claim(nodes) {
    			claim_component(tailwindcss.$$.fragment, nodes);
    			t0 = claim_space(nodes);
    			div = claim_element(nodes, "DIV", {});
    			var div_nodes = children(div);
    			info.block.l(div_nodes);
    			t1 = claim_space(div_nodes);
    			if_block.l(div_nodes);
    			div_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			add_location(div, file$f, 126, 0, 3031);
    		},
    		m: function mount(target, anchor) {
    			mount_component(tailwindcss, target, anchor);
    			insert_dev(target, t0, anchor);
    			insert_dev(target, div, anchor);
    			info.block.m(div, info.anchor = null);
    			info.mount = () => div;
    			info.anchor = t1;
    			append_dev(div, t1);
    			if_blocks[current_block_type_index].m(div, null);
    			current = true;

    			if (!mounted) {
    				dispose = listen_dev(window, "keydown", /*handleKeydown*/ ctx[14], false, false, false);
    				mounted = true;
    			}
    		},
    		p: function update(new_ctx, dirty) {
    			ctx = new_ctx;
    			info.ctx = ctx;
    			dirty[0] & /*fetchClients*/ 256 && promise !== (promise = /*fetchClients*/ ctx[8]) && handle_promise(promise, info);
    			let previous_block_index = current_block_type_index;
    			current_block_type_index = select_block_type(ctx);

    			if (current_block_type_index === previous_block_index) {
    				if_blocks[current_block_type_index].p(ctx, dirty);
    			} else {
    				group_outros();

    				transition_out(if_blocks[previous_block_index], 1, 1, () => {
    					if_blocks[previous_block_index] = null;
    				});

    				check_outros();
    				if_block = if_blocks[current_block_type_index];

    				if (!if_block) {
    					if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);
    					if_block.c();
    				}

    				transition_in(if_block, 1);
    				if_block.m(div, null);
    			}
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(tailwindcss.$$.fragment, local);
    			transition_in(info.block);
    			transition_in(if_block);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(tailwindcss.$$.fragment, local);

    			for (let i = 0; i < 3; i += 1) {
    				const block = info.blocks[i];
    				transition_out(block);
    			}

    			transition_out(if_block);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			destroy_component(tailwindcss, detaching);
    			if (detaching) detach_dev(t0);
    			if (detaching) detach_dev(div);
    			info.block.d();
    			info.token = null;
    			info = null;
    			if_blocks[current_block_type_index].d();
    			mounted = false;
    			dispose();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$j.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$j($$self, $$props, $$invalidate) {
    	let printable = false;
    	let exportable = false;
    	let showForm = false;
    	let clientName;
    	let email;
    	let phone;
    	let address;
    	let selectedPaymentMethod;
    	let selectedCompany;
    	let selectedEmployee;
    	let fetchClients;
    	let clientsData;
    	let isMounted;
    	let formTitle = "Add Client";
    	let postURL;
    	let isFormInvalid;
    	let body;

    	const clearFormInputs = () => {
    		$$invalidate(1, clientName = "");
    		$$invalidate(2, email = "");
    		$$invalidate(3, phone = "");
    		$$invalidate(4, address = "");
    		$$invalidate(5, selectedPaymentMethod = null);
    		$$invalidate(6, selectedCompany = null);
    		$$invalidate(7, selectedEmployee = null);
    	};

    	const prepareBody = () => {
    		body = {
    			name: clientName,
    			email,
    			phone,
    			address,
    			paym: selectedPaymentMethod,
    			companyid: selectedCompany,
    			employeeid: selectedEmployee
    		};
    	};

    	const fetchData = () => {
    		if (isMounted) {
    			$$invalidate(8, fetchClients = getData("http://localhost/doc-api/client/read"));

    			(async function () {
    				$$invalidate(9, clientsData = await fetchClients);
    			})();
    		}
    	};

    	const handleKeydown = e => {
    		if (e.key === "a" && e.altKey) {
    			$$invalidate(0, showForm = true);
    		}
    	};

    	let submit = () => {
    		if (isFormInvalid) return;
    		prepareBody();

    		if (isMounted) {
    			submitData(postURL, body);
    			$$invalidate(0, showForm = false);
    		}
    	};

    	const handleRowClick = e => {
    		if (e.detail.target.name === "editClientBtn") {
    			$$invalidate(1, clientName = e.detail.row.name);
    			$$invalidate(2, email = e.detail.row.email);
    			$$invalidate(3, phone = e.detail.row.phone);
    			$$invalidate(4, address = e.detail.row.address);

    			$$invalidate(5, selectedPaymentMethod = {
    				value: e.detail.row.paymid, // this does not exist
    				label: e.detail.row.paym
    			});

    			$$invalidate(6, selectedCompany = {
    				value: e.detail.row.companyid,
    				label: e.detail.row.companyname
    			});

    			$$invalidate(7, selectedEmployee = {
    				value: e.detail.row.employeeid,
    				label: e.detail.row.employeename
    			});

    			$$invalidate(10, formTitle = "Edit Client");
    			$$invalidate(0, showForm = true);
    			postURL = "http://localhost/doc-api/client/update";
    		}

    		if (e.detail.target.name === "statusChangeBtn") fetchData();
    	};

    	const handleNewClient = () => {
    		postURL = "http://localhost/doc-api/client/create";
    		clearFormInputs();
    		$$invalidate(0, showForm = true);
    	};

    	onMount(() => {
    		isMounted = true;
    		fetchData();
    		clearFormInputs();
    	});

    	onDestroy(() => {
    		isMounted = false;
    	});

    	const writable_props = [];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console.warn(`<Clients> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("Clients", $$slots, []);

    	function form_clientName_binding(value) {
    		clientName = value;
    		$$invalidate(1, clientName);
    	}

    	function form_email_binding(value) {
    		email = value;
    		$$invalidate(2, email);
    	}

    	function form_phone_binding(value) {
    		phone = value;
    		$$invalidate(3, phone);
    	}

    	function form_address_binding(value) {
    		address = value;
    		$$invalidate(4, address);
    	}

    	function form_selectedPaymentMethod_binding(value) {
    		selectedPaymentMethod = value;
    		$$invalidate(5, selectedPaymentMethod);
    	}

    	function form_selectedCompany_binding(value) {
    		selectedCompany = value;
    		$$invalidate(6, selectedCompany);
    	}

    	function form_selectedEmployee_binding(value) {
    		selectedEmployee = value;
    		$$invalidate(7, selectedEmployee);
    	}

    	function form_isFormInvalid_binding(value) {
    		isFormInvalid = value;
    		$$invalidate(11, isFormInvalid);
    	}

    	function form_showForm_binding(value) {
    		showForm = value;
    		$$invalidate(0, showForm);
    	}

    	$$self.$capture_state = () => ({
    		onMount,
    		onDestroy,
    		Tailwindcss,
    		Datatable: DataTable,
    		Spinner,
    		Form: ClientForm,
    		slide,
    		getData,
    		submitData,
    		columns,
    		printable,
    		exportable,
    		showForm,
    		clientName,
    		email,
    		phone,
    		address,
    		selectedPaymentMethod,
    		selectedCompany,
    		selectedEmployee,
    		fetchClients,
    		clientsData,
    		isMounted,
    		formTitle,
    		postURL,
    		isFormInvalid,
    		body,
    		clearFormInputs,
    		prepareBody,
    		fetchData,
    		handleKeydown,
    		submit,
    		handleRowClick,
    		handleNewClient
    	});

    	$$self.$inject_state = $$props => {
    		if ("printable" in $$props) $$invalidate(12, printable = $$props.printable);
    		if ("exportable" in $$props) $$invalidate(13, exportable = $$props.exportable);
    		if ("showForm" in $$props) $$invalidate(0, showForm = $$props.showForm);
    		if ("clientName" in $$props) $$invalidate(1, clientName = $$props.clientName);
    		if ("email" in $$props) $$invalidate(2, email = $$props.email);
    		if ("phone" in $$props) $$invalidate(3, phone = $$props.phone);
    		if ("address" in $$props) $$invalidate(4, address = $$props.address);
    		if ("selectedPaymentMethod" in $$props) $$invalidate(5, selectedPaymentMethod = $$props.selectedPaymentMethod);
    		if ("selectedCompany" in $$props) $$invalidate(6, selectedCompany = $$props.selectedCompany);
    		if ("selectedEmployee" in $$props) $$invalidate(7, selectedEmployee = $$props.selectedEmployee);
    		if ("fetchClients" in $$props) $$invalidate(8, fetchClients = $$props.fetchClients);
    		if ("clientsData" in $$props) $$invalidate(9, clientsData = $$props.clientsData);
    		if ("isMounted" in $$props) isMounted = $$props.isMounted;
    		if ("formTitle" in $$props) $$invalidate(10, formTitle = $$props.formTitle);
    		if ("postURL" in $$props) postURL = $$props.postURL;
    		if ("isFormInvalid" in $$props) $$invalidate(11, isFormInvalid = $$props.isFormInvalid);
    		if ("body" in $$props) body = $$props.body;
    		if ("submit" in $$props) $$invalidate(15, submit = $$props.submit);
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	return [
    		showForm,
    		clientName,
    		email,
    		phone,
    		address,
    		selectedPaymentMethod,
    		selectedCompany,
    		selectedEmployee,
    		fetchClients,
    		clientsData,
    		formTitle,
    		isFormInvalid,
    		printable,
    		exportable,
    		handleKeydown,
    		submit,
    		handleRowClick,
    		handleNewClient,
    		isMounted,
    		postURL,
    		body,
    		clearFormInputs,
    		prepareBody,
    		fetchData,
    		form_clientName_binding,
    		form_email_binding,
    		form_phone_binding,
    		form_address_binding,
    		form_selectedPaymentMethod_binding,
    		form_selectedCompany_binding,
    		form_selectedEmployee_binding,
    		form_isFormInvalid_binding,
    		form_showForm_binding
    	];
    }

    class Clients extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance$j, create_fragment$j, safe_not_equal, {}, [-1, -1]);

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "Clients",
    			options,
    			id: create_fragment$j.name
    		});
    	}
    }

    var columns$1 = [
      // Array of objects
      {
        label: "Clients", // Column name
        field: "clientname", // Field name from row
        numeric: false, // Affects sorting
        html: false, // Escapes output if false.
      },
      {
        label: "Total Due", // Column name
        field: "awss", // Field name from row
        numeric: true, // Affects sorting
        html: false, // Escapes output if false.
      },
      {
        label: "Total Due",
        field: function (data) {
          return "<p class='py-2'> $" + data.awss + "</p>";
        },
        numeric: false,
        html: true,
      },
      {
        label: "Status",
        field: function (data) {
          return (
            '<button name="statusChangeBtn" class="outline-none">' +
            data.statusInfo +
            "</button>"
          );
        },
        numeric: false,
        html: true,
      },
      {
        label: "Status",
        field: "status",
        numeric: true,
        html: false,
      },
      {
        label: "Inv. #",
        field: "id",
        numeric: false,
        html: false,
      },
      {
        label: "Email",
        field: "email",
        numeric: false,
        html: false,
      },
      {
        label: "Month",
        field: "date",
        numeric: false,
        html: false,
      },
      {
        label: "Company",
        field: "companyname",
        numeric: false,
        html: false,
      },
      {
        label: "Pay Method",
        field: "paym",
        numeric: false,
        html: false,
      },
      {
        label: "Charges",
        field: function (data) {
          return "$" + (data.awss - data.amount).toFixed(2);
        },
        numeric: false,
        html: true,
      },
    ];

    /* src\routes\Collections.svelte generated by Svelte v3.23.0 */
    const file$g = "src\\routes\\Collections.svelte";

    // (81:2) <Route path="bww">
    function create_default_slot_4$1(ctx) {
    	let p;
    	let t0_value = /*setcompany*/ ctx[3]() + "";
    	let t0;
    	let t1;
    	let t2_value = /*fetchData*/ ctx[4]() + "";
    	let t2;

    	const block = {
    		c: function create() {
    			p = element("p");
    			t0 = text(t0_value);
    			t1 = space();
    			t2 = text(t2_value);
    			this.h();
    		},
    		l: function claim(nodes) {
    			p = claim_element(nodes, "P", { class: true });
    			var p_nodes = children(p);
    			t0 = claim_text(p_nodes, t0_value);
    			t1 = claim_space(p_nodes);
    			t2 = claim_text(p_nodes, t2_value);
    			p_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(p, "class", "hidden");
    			add_location(p, file$g, 81, 4, 2241);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, p, anchor);
    			append_dev(p, t0);
    			append_dev(p, t1);
    			append_dev(p, t2);
    		},
    		p: noop,
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(p);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot_4$1.name,
    		type: "slot",
    		source: "(81:2) <Route path=\\\"bww\\\">",
    		ctx
    	});

    	return block;
    }

    // (84:2) <Route path="itec">
    function create_default_slot_3$1(ctx) {
    	let p;
    	let t0_value = /*setcompany*/ ctx[3]() + "";
    	let t0;
    	let t1;
    	let t2_value = /*fetchData*/ ctx[4]() + "";
    	let t2;

    	const block = {
    		c: function create() {
    			p = element("p");
    			t0 = text(t0_value);
    			t1 = space();
    			t2 = text(t2_value);
    			this.h();
    		},
    		l: function claim(nodes) {
    			p = claim_element(nodes, "P", { class: true });
    			var p_nodes = children(p);
    			t0 = claim_text(p_nodes, t0_value);
    			t1 = claim_space(p_nodes);
    			t2 = claim_text(p_nodes, t2_value);
    			p_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(p, "class", "hidden");
    			add_location(p, file$g, 84, 4, 2332);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, p, anchor);
    			append_dev(p, t0);
    			append_dev(p, t1);
    			append_dev(p, t2);
    		},
    		p: noop,
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(p);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot_3$1.name,
    		type: "slot",
    		source: "(84:2) <Route path=\\\"itec\\\">",
    		ctx
    	});

    	return block;
    }

    // (87:2) <Route path="thread">
    function create_default_slot_2$1(ctx) {
    	let p;
    	let t0_value = /*setcompany*/ ctx[3]() + "";
    	let t0;
    	let t1;
    	let t2_value = /*fetchData*/ ctx[4]() + "";
    	let t2;

    	const block = {
    		c: function create() {
    			p = element("p");
    			t0 = text(t0_value);
    			t1 = space();
    			t2 = text(t2_value);
    			this.h();
    		},
    		l: function claim(nodes) {
    			p = claim_element(nodes, "P", { class: true });
    			var p_nodes = children(p);
    			t0 = claim_text(p_nodes, t0_value);
    			t1 = claim_space(p_nodes);
    			t2 = claim_text(p_nodes, t2_value);
    			p_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(p, "class", "hidden");
    			add_location(p, file$g, 87, 4, 2425);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, p, anchor);
    			append_dev(p, t0);
    			append_dev(p, t1);
    			append_dev(p, t2);
    		},
    		p: noop,
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(p);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot_2$1.name,
    		type: "slot",
    		source: "(87:2) <Route path=\\\"thread\\\">",
    		ctx
    	});

    	return block;
    }

    // (90:2) <Route path="pending">
    function create_default_slot_1$1(ctx) {
    	let p;
    	let t0_value = /*setcompany*/ ctx[3]() + "";
    	let t0;
    	let t1;
    	let t2_value = /*fetchData*/ ctx[4]() + "";
    	let t2;

    	const block = {
    		c: function create() {
    			p = element("p");
    			t0 = text(t0_value);
    			t1 = space();
    			t2 = text(t2_value);
    			this.h();
    		},
    		l: function claim(nodes) {
    			p = claim_element(nodes, "P", { class: true });
    			var p_nodes = children(p);
    			t0 = claim_text(p_nodes, t0_value);
    			t1 = claim_space(p_nodes);
    			t2 = claim_text(p_nodes, t2_value);
    			p_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(p, "class", "hidden");
    			add_location(p, file$g, 90, 4, 2519);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, p, anchor);
    			append_dev(p, t0);
    			append_dev(p, t1);
    			append_dev(p, t2);
    		},
    		p: noop,
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(p);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot_1$1.name,
    		type: "slot",
    		source: "(90:2) <Route path=\\\"pending\\\">",
    		ctx
    	});

    	return block;
    }

    // (75:0) <Router>
    function create_default_slot$7(ctx) {
    	let t0;
    	let t1;
    	let t2;
    	let t3;
    	let t4;
    	let t5;
    	let t6;
    	let current;
    	const link0 = new Link({ props: { to: "bww" }, $$inline: true });
    	const link1 = new Link({ props: { to: "itec" }, $$inline: true });
    	const link2 = new Link({ props: { to: "thread" }, $$inline: true });
    	const link3 = new Link({ props: { to: "pending" }, $$inline: true });

    	const route0 = new Route({
    			props: {
    				path: "bww",
    				$$slots: { default: [create_default_slot_4$1] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const route1 = new Route({
    			props: {
    				path: "itec",
    				$$slots: { default: [create_default_slot_3$1] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const route2 = new Route({
    			props: {
    				path: "thread",
    				$$slots: { default: [create_default_slot_2$1] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const route3 = new Route({
    			props: {
    				path: "pending",
    				$$slots: { default: [create_default_slot_1$1] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const block = {
    		c: function create() {
    			create_component(link0.$$.fragment);
    			t0 = space();
    			create_component(link1.$$.fragment);
    			t1 = space();
    			create_component(link2.$$.fragment);
    			t2 = space();
    			create_component(link3.$$.fragment);
    			t3 = space();
    			create_component(route0.$$.fragment);
    			t4 = space();
    			create_component(route1.$$.fragment);
    			t5 = space();
    			create_component(route2.$$.fragment);
    			t6 = space();
    			create_component(route3.$$.fragment);
    		},
    		l: function claim(nodes) {
    			claim_component(link0.$$.fragment, nodes);
    			t0 = claim_space(nodes);
    			claim_component(link1.$$.fragment, nodes);
    			t1 = claim_space(nodes);
    			claim_component(link2.$$.fragment, nodes);
    			t2 = claim_space(nodes);
    			claim_component(link3.$$.fragment, nodes);
    			t3 = claim_space(nodes);
    			claim_component(route0.$$.fragment, nodes);
    			t4 = claim_space(nodes);
    			claim_component(route1.$$.fragment, nodes);
    			t5 = claim_space(nodes);
    			claim_component(route2.$$.fragment, nodes);
    			t6 = claim_space(nodes);
    			claim_component(route3.$$.fragment, nodes);
    		},
    		m: function mount(target, anchor) {
    			mount_component(link0, target, anchor);
    			insert_dev(target, t0, anchor);
    			mount_component(link1, target, anchor);
    			insert_dev(target, t1, anchor);
    			mount_component(link2, target, anchor);
    			insert_dev(target, t2, anchor);
    			mount_component(link3, target, anchor);
    			insert_dev(target, t3, anchor);
    			mount_component(route0, target, anchor);
    			insert_dev(target, t4, anchor);
    			mount_component(route1, target, anchor);
    			insert_dev(target, t5, anchor);
    			mount_component(route2, target, anchor);
    			insert_dev(target, t6, anchor);
    			mount_component(route3, target, anchor);
    			current = true;
    		},
    		p: function update(ctx, dirty) {
    			const route0_changes = {};

    			if (dirty & /*$$scope*/ 512) {
    				route0_changes.$$scope = { dirty, ctx };
    			}

    			route0.$set(route0_changes);
    			const route1_changes = {};

    			if (dirty & /*$$scope*/ 512) {
    				route1_changes.$$scope = { dirty, ctx };
    			}

    			route1.$set(route1_changes);
    			const route2_changes = {};

    			if (dirty & /*$$scope*/ 512) {
    				route2_changes.$$scope = { dirty, ctx };
    			}

    			route2.$set(route2_changes);
    			const route3_changes = {};

    			if (dirty & /*$$scope*/ 512) {
    				route3_changes.$$scope = { dirty, ctx };
    			}

    			route3.$set(route3_changes);
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(link0.$$.fragment, local);
    			transition_in(link1.$$.fragment, local);
    			transition_in(link2.$$.fragment, local);
    			transition_in(link3.$$.fragment, local);
    			transition_in(route0.$$.fragment, local);
    			transition_in(route1.$$.fragment, local);
    			transition_in(route2.$$.fragment, local);
    			transition_in(route3.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(link0.$$.fragment, local);
    			transition_out(link1.$$.fragment, local);
    			transition_out(link2.$$.fragment, local);
    			transition_out(link3.$$.fragment, local);
    			transition_out(route0.$$.fragment, local);
    			transition_out(route1.$$.fragment, local);
    			transition_out(route2.$$.fragment, local);
    			transition_out(route3.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			destroy_component(link0, detaching);
    			if (detaching) detach_dev(t0);
    			destroy_component(link1, detaching);
    			if (detaching) detach_dev(t1);
    			destroy_component(link2, detaching);
    			if (detaching) detach_dev(t2);
    			destroy_component(link3, detaching);
    			if (detaching) detach_dev(t3);
    			destroy_component(route0, detaching);
    			if (detaching) detach_dev(t4);
    			destroy_component(route1, detaching);
    			if (detaching) detach_dev(t5);
    			destroy_component(route2, detaching);
    			if (detaching) detach_dev(t6);
    			destroy_component(route3, detaching);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot$7.name,
    		type: "slot",
    		source: "(75:0) <Router>",
    		ctx
    	});

    	return block;
    }

    // (1:0) <script>    import { onMount, onDestroy }
    function create_catch_block$2(ctx) {
    	const block = {
    		c: noop,
    		l: noop,
    		m: noop,
    		i: noop,
    		o: noop,
    		d: noop
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_catch_block$2.name,
    		type: "catch",
    		source: "(1:0) <script>    import { onMount, onDestroy }",
    		ctx
    	});

    	return block;
    }

    // (1:0) <script>    import { onMount, onDestroy }
    function create_then_block$2(ctx) {
    	const block = {
    		c: noop,
    		l: noop,
    		m: noop,
    		i: noop,
    		o: noop,
    		d: noop
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_then_block$2.name,
    		type: "then",
    		source: "(1:0) <script>    import { onMount, onDestroy }",
    		ctx
    	});

    	return block;
    }

    // (96:24)       <Spinner />    {/await}
    function create_pending_block$2(ctx) {
    	let current;
    	const spinner = new Spinner({ $$inline: true });

    	const block = {
    		c: function create() {
    			create_component(spinner.$$.fragment);
    		},
    		l: function claim(nodes) {
    			claim_component(spinner.$$.fragment, nodes);
    		},
    		m: function mount(target, anchor) {
    			mount_component(spinner, target, anchor);
    			current = true;
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(spinner.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(spinner.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			destroy_component(spinner, detaching);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_pending_block$2.name,
    		type: "pending",
    		source: "(96:24)       <Spinner />    {/await}",
    		ctx
    	});

    	return block;
    }

    function create_fragment$k(ctx) {
    	let t0;
    	let div1;
    	let promise;
    	let t1;
    	let div0;
    	let current;

    	const router = new Router({
    			props: {
    				$$slots: { default: [create_default_slot$7] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	let info = {
    		ctx,
    		current: null,
    		token: null,
    		pending: create_pending_block$2,
    		then: create_then_block$2,
    		catch: create_catch_block$2,
    		blocks: [,,,]
    	};

    	handle_promise(promise = /*fetchInvoices*/ ctx[1], info);

    	const datatable = new DataTable({
    			props: {
    				title: /*tableTitle*/ ctx[2],
    				rows: /*invoicesData*/ ctx[0],
    				columns: columns$1,
    				process: "local",
    				columnToCustomize: "statusInfo",
    				customizedTargetColor: {
    					Late: "yellow",
    					Due: "red",
    					Paid: "green"
    				}
    			},
    			$$inline: true
    		});

    	datatable.$on("row-click", /*handleRowClick*/ ctx[5]);

    	const block = {
    		c: function create() {
    			create_component(router.$$.fragment);
    			t0 = space();
    			div1 = element("div");
    			info.block.c();
    			t1 = space();
    			div0 = element("div");
    			create_component(datatable.$$.fragment);
    			this.h();
    		},
    		l: function claim(nodes) {
    			claim_component(router.$$.fragment, nodes);
    			t0 = claim_space(nodes);
    			div1 = claim_element(nodes, "DIV", {});
    			var div1_nodes = children(div1);
    			info.block.l(div1_nodes);
    			t1 = claim_space(div1_nodes);
    			div0 = claim_element(div1_nodes, "DIV", {});
    			var div0_nodes = children(div0);
    			claim_component(datatable.$$.fragment, div0_nodes);
    			div0_nodes.forEach(detach_dev);
    			div1_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			add_location(div0, file$g, 98, 2, 2660);
    			add_location(div1, file$g, 94, 0, 2596);
    		},
    		m: function mount(target, anchor) {
    			mount_component(router, target, anchor);
    			insert_dev(target, t0, anchor);
    			insert_dev(target, div1, anchor);
    			info.block.m(div1, info.anchor = null);
    			info.mount = () => div1;
    			info.anchor = t1;
    			append_dev(div1, t1);
    			append_dev(div1, div0);
    			mount_component(datatable, div0, null);
    			current = true;
    		},
    		p: function update(new_ctx, [dirty]) {
    			ctx = new_ctx;
    			const router_changes = {};

    			if (dirty & /*$$scope*/ 512) {
    				router_changes.$$scope = { dirty, ctx };
    			}

    			router.$set(router_changes);
    			info.ctx = ctx;
    			dirty & /*fetchInvoices*/ 2 && promise !== (promise = /*fetchInvoices*/ ctx[1]) && handle_promise(promise, info);
    			const datatable_changes = {};
    			if (dirty & /*tableTitle*/ 4) datatable_changes.title = /*tableTitle*/ ctx[2];
    			if (dirty & /*invoicesData*/ 1) datatable_changes.rows = /*invoicesData*/ ctx[0];
    			datatable.$set(datatable_changes);
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(router.$$.fragment, local);
    			transition_in(info.block);
    			transition_in(datatable.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(router.$$.fragment, local);

    			for (let i = 0; i < 3; i += 1) {
    				const block = info.blocks[i];
    				transition_out(block);
    			}

    			transition_out(datatable.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			destroy_component(router, detaching);
    			if (detaching) detach_dev(t0);
    			if (detaching) detach_dev(div1);
    			info.block.d();
    			info.token = null;
    			info = null;
    			destroy_component(datatable);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$k.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$k($$self, $$props, $$invalidate) {
    	let isMounted;
    	let invoicesData;
    	let fetchInvoices;
    	let company;
    	let tableTitle;

    	let companyToName = {
    		bww: "Buffalo",
    		itec: "iTec",
    		thread: "Thread"
    	};

    	const setcompany = () => {
    		if (typeof window !== "undefined") {
    			let url = window.location.href.toString();
    			company = url.substring(url.lastIndexOf("/") + 1);
    			if (company in companyToName) $$invalidate(2, tableTitle = companyToName[company] + "'s Collection of May 2020"); else $$invalidate(2, tableTitle = "Pending Collections Across Companies");
    		}
    	};

    	const fetchData = () => {
    		if (isMounted) {
    			$$invalidate(1, fetchInvoices = getData("http://localhost/doc-api/invoice/read/" + company));

    			(async function () {
    				$$invalidate(0, invoicesData = await fetchInvoices);
    			})();
    		}
    	};

    	const handleRowClick = e => {
    		if (e.detail.target.name === "editOrderBtn") {
    			orderName = e.detail.row.name;
    			price = e.detail.row.price;

    			selectedClient = {
    				value: e.detail.row.clientid,
    				label: e.detail.row.clientname
    			};

    			selectedVendor = {
    				value: e.detail.row.vendorid,
    				label: e.detail.row.vendorname
    			};

    			rush = e.detail.row.status == "Rush" ? true : false;
    			formTitle = "Edit Order";
    			showForm = true;
    			postURL = "http://localhost/doc-api/order/update";
    		}

    		if (e.detail.target.name === "statusChangeBtn") fetchData();
    	};

    	onMount(() => {
    		isMounted = true;
    		setcompany();
    		fetchData();
    	});

    	onDestroy(() => {
    		isMounted = false;
    	});

    	const writable_props = [];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console.warn(`<Collections> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("Collections", $$slots, []);

    	$$self.$capture_state = () => ({
    		onMount,
    		onDestroy,
    		Router,
    		Link,
    		Route,
    		getData,
    		submitData,
    		columns: columns$1,
    		Tailwindcss,
    		Datatable: DataTable,
    		Spinner,
    		isMounted,
    		invoicesData,
    		fetchInvoices,
    		company,
    		tableTitle,
    		companyToName,
    		setcompany,
    		fetchData,
    		handleRowClick
    	});

    	$$self.$inject_state = $$props => {
    		if ("isMounted" in $$props) isMounted = $$props.isMounted;
    		if ("invoicesData" in $$props) $$invalidate(0, invoicesData = $$props.invoicesData);
    		if ("fetchInvoices" in $$props) $$invalidate(1, fetchInvoices = $$props.fetchInvoices);
    		if ("company" in $$props) company = $$props.company;
    		if ("tableTitle" in $$props) $$invalidate(2, tableTitle = $$props.tableTitle);
    		if ("companyToName" in $$props) companyToName = $$props.companyToName;
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	return [invoicesData, fetchInvoices, tableTitle, setcompany, fetchData, handleRowClick];
    }

    class Collections extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance$k, create_fragment$k, safe_not_equal, {});

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "Collections",
    			options,
    			id: create_fragment$k.name
    		});
    	}
    }

    /* src\components\forms\OrderForm.svelte generated by Svelte v3.23.0 */

    const { console: console_1$2 } = globals;
    const file$h = "src\\components\\forms\\OrderForm.svelte";

    // (1:0) <script>    import { onMount, onDestroy }
    function create_catch_block$3(ctx) {
    	const block = {
    		c: noop,
    		l: noop,
    		m: noop,
    		i: noop,
    		o: noop,
    		d: noop
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_catch_block$3.name,
    		type: "catch",
    		source: "(1:0) <script>    import { onMount, onDestroy }",
    		ctx
    	});

    	return block;
    }

    // (1:0) <script>    import { onMount, onDestroy }
    function create_then_block$3(ctx) {
    	const block = {
    		c: noop,
    		l: noop,
    		m: noop,
    		i: noop,
    		o: noop,
    		d: noop
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_then_block$3.name,
    		type: "then",
    		source: "(1:0) <script>    import { onMount, onDestroy }",
    		ctx
    	});

    	return block;
    }

    // (95:20)     <Spinner />  {/await}
    function create_pending_block$3(ctx) {
    	let current;
    	const spinner = new Spinner({ $$inline: true });

    	const block = {
    		c: function create() {
    			create_component(spinner.$$.fragment);
    		},
    		l: function claim(nodes) {
    			claim_component(spinner.$$.fragment, nodes);
    		},
    		m: function mount(target, anchor) {
    			mount_component(spinner, target, anchor);
    			current = true;
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(spinner.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(spinner.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			destroy_component(spinner, detaching);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_pending_block$3.name,
    		type: "pending",
    		source: "(95:20)     <Spinner />  {/await}",
    		ctx
    	});

    	return block;
    }

    // (113:6) {#if isOrderNameDirty && isOrderNameEmpty}
    function create_if_block_3$3(ctx) {
    	let p;
    	let t;

    	const block = {
    		c: function create() {
    			p = element("p");
    			t = text("Please fill out this field.");
    			this.h();
    		},
    		l: function claim(nodes) {
    			p = claim_element(nodes, "P", { class: true });
    			var p_nodes = children(p);
    			t = claim_text(p_nodes, "Please fill out this field.");
    			p_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(p, "class", "text-red-500 text-xs italic");
    			add_location(p, file$h, 113, 8, 3076);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, p, anchor);
    			append_dev(p, t);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(p);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_3$3.name,
    		type: "if",
    		source: "(113:6) {#if isOrderNameDirty && isOrderNameEmpty}",
    		ctx
    	});

    	return block;
    }

    // (125:6) {#if isClientSelectDirty && isClientEmpty}
    function create_if_block_2$3(ctx) {
    	let p;
    	let t;

    	const block = {
    		c: function create() {
    			p = element("p");
    			t = text("Please fill out this field.");
    			this.h();
    		},
    		l: function claim(nodes) {
    			p = claim_element(nodes, "P", { class: true });
    			var p_nodes = children(p);
    			t = claim_text(p_nodes, "Please fill out this field.");
    			p_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(p, "class", "text-red-500 text-xs italic");
    			add_location(p, file$h, 125, 8, 3528);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, p, anchor);
    			append_dev(p, t);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(p);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_2$3.name,
    		type: "if",
    		source: "(125:6) {#if isClientSelectDirty && isClientEmpty}",
    		ctx
    	});

    	return block;
    }

    // (138:6) {#if isPriceDirty && isPriceEmpty && isNaN(suggestedPrice)}
    function create_if_block_1$4(ctx) {
    	let p;
    	let t;

    	const block = {
    		c: function create() {
    			p = element("p");
    			t = text("Please fill out this field.");
    			this.h();
    		},
    		l: function claim(nodes) {
    			p = claim_element(nodes, "P", { class: true });
    			var p_nodes = children(p);
    			t = claim_text(p_nodes, "Please fill out this field.");
    			p_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(p, "class", "text-red-500 text-xs italic");
    			add_location(p, file$h, 138, 8, 4089);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, p, anchor);
    			append_dev(p, t);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(p);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block_1$4.name,
    		type: "if",
    		source: "(138:6) {#if isPriceDirty && isPriceEmpty && isNaN(suggestedPrice)}",
    		ctx
    	});

    	return block;
    }

    // (150:6) {#if isVendorSelectDirty && isVendorEmpty}
    function create_if_block$7(ctx) {
    	let p;
    	let t;

    	const block = {
    		c: function create() {
    			p = element("p");
    			t = text("Please fill out this field.");
    			this.h();
    		},
    		l: function claim(nodes) {
    			p = claim_element(nodes, "P", { class: true });
    			var p_nodes = children(p);
    			t = claim_text(p_nodes, "Please fill out this field.");
    			p_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(p, "class", "text-red-500 text-xs italic");
    			add_location(p, file$h, 150, 8, 4541);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, p, anchor);
    			append_dev(p, t);
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(p);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block$7.name,
    		type: "if",
    		source: "(150:6) {#if isVendorSelectDirty && isVendorEmpty}",
    		ctx
    	});

    	return block;
    }

    function create_fragment$l(ctx) {
    	let promise;
    	let t0;
    	let form;
    	let div0;
    	let h2;
    	let t1;
    	let t2;
    	let div2;
    	let div1;
    	let input0;
    	let t3;
    	let t4;
    	let div5;
    	let div3;
    	let updating_selectedItemId;
    	let t5;
    	let t6;
    	let div4;
    	let input1;
    	let input1_placeholder_value;
    	let t7;
    	let show_if = /*isPriceDirty*/ ctx[13] && /*isPriceEmpty*/ ctx[16] && isNaN(/*suggestedPrice*/ ctx[2]);
    	let t8;
    	let div11;
    	let div6;
    	let updating_selectedItemId_1;
    	let t9;
    	let t10;
    	let div10;
    	let div9;
    	let div7;
    	let updating_checked;
    	let t11;
    	let div8;
    	let label;
    	let t12;
    	let t13;
    	let div13;
    	let div12;
    	let button0;
    	let t14;
    	let t15;
    	let button1;
    	let t16;
    	let current;
    	let mounted;
    	let dispose;

    	let info = {
    		ctx,
    		current: null,
    		token: null,
    		pending: create_pending_block$3,
    		then: create_then_block$3,
    		catch: create_catch_block$3,
    		blocks: [,,,]
    	};

    	handle_promise(promise = /*allPromises*/ ctx[11], info);
    	let if_block0 = /*isOrderNameDirty*/ ctx[12] && /*isOrderNameEmpty*/ ctx[18] && create_if_block_3$3(ctx);

    	function select0_selectedItemId_binding(value) {
    		/*select0_selectedItemId_binding*/ ctx[28].call(null, value);
    	}

    	let select0_props = {
    		items: /*clientsData*/ ctx[9],
    		placeholder: "Select Client"
    	};

    	if (/*selectedClient*/ ctx[3] !== void 0) {
    		select0_props.selectedItemId = /*selectedClient*/ ctx[3];
    	}

    	const select0 = new Select({ props: select0_props, $$inline: true });
    	binding_callbacks.push(() => bind(select0, "selectedItemId", select0_selectedItemId_binding));
    	select0.$on("focus", /*focus_handler_1*/ ctx[29]);
    	let if_block1 = /*isClientSelectDirty*/ ctx[14] && /*isClientEmpty*/ ctx[17] && create_if_block_2$3(ctx);
    	let if_block2 = show_if && create_if_block_1$4(ctx);

    	function select1_selectedItemId_binding(value) {
    		/*select1_selectedItemId_binding*/ ctx[32].call(null, value);
    	}

    	let select1_props = {
    		items: /*vendorsData*/ ctx[10],
    		placeholder: "Select Vendor"
    	};

    	if (/*selectedVendor*/ ctx[4] !== void 0) {
    		select1_props.selectedItemId = /*selectedVendor*/ ctx[4];
    	}

    	const select1 = new Select({ props: select1_props, $$inline: true });
    	binding_callbacks.push(() => bind(select1, "selectedItemId", select1_selectedItemId_binding));
    	select1.$on("focus", /*focus_handler_3*/ ctx[33]);
    	let if_block3 = /*isVendorSelectDirty*/ ctx[15] && /*isVendorEmpty*/ ctx[19] && create_if_block$7(ctx);

    	function checkbox_checked_binding(value) {
    		/*checkbox_checked_binding*/ ctx[34].call(null, value);
    	}

    	let checkbox_props = { size: "2rem" };

    	if (/*rush*/ ctx[0] !== void 0) {
    		checkbox_props.checked = /*rush*/ ctx[0];
    	}

    	const checkbox = new Checkbox({ props: checkbox_props, $$inline: true });
    	binding_callbacks.push(() => bind(checkbox, "checked", checkbox_checked_binding));

    	const block = {
    		c: function create() {
    			info.block.c();
    			t0 = space();
    			form = element("form");
    			div0 = element("div");
    			h2 = element("h2");
    			t1 = text(/*title*/ ctx[7]);
    			t2 = space();
    			div2 = element("div");
    			div1 = element("div");
    			input0 = element("input");
    			t3 = space();
    			if (if_block0) if_block0.c();
    			t4 = space();
    			div5 = element("div");
    			div3 = element("div");
    			create_component(select0.$$.fragment);
    			t5 = space();
    			if (if_block1) if_block1.c();
    			t6 = space();
    			div4 = element("div");
    			input1 = element("input");
    			t7 = space();
    			if (if_block2) if_block2.c();
    			t8 = space();
    			div11 = element("div");
    			div6 = element("div");
    			create_component(select1.$$.fragment);
    			t9 = space();
    			if (if_block3) if_block3.c();
    			t10 = space();
    			div10 = element("div");
    			div9 = element("div");
    			div7 = element("div");
    			create_component(checkbox.$$.fragment);
    			t11 = space();
    			div8 = element("div");
    			label = element("label");
    			t12 = text("Rush?");
    			t13 = space();
    			div13 = element("div");
    			div12 = element("div");
    			button0 = element("button");
    			t14 = text("Add");
    			t15 = space();
    			button1 = element("button");
    			t16 = text("Cancel");
    			this.h();
    		},
    		l: function claim(nodes) {
    			info.block.l(nodes);
    			t0 = claim_space(nodes);
    			form = claim_element(nodes, "FORM", { class: true });
    			var form_nodes = children(form);
    			div0 = claim_element(form_nodes, "DIV", {});
    			var div0_nodes = children(div0);
    			h2 = claim_element(div0_nodes, "H2", { class: true });
    			var h2_nodes = children(h2);
    			t1 = claim_text(h2_nodes, /*title*/ ctx[7]);
    			h2_nodes.forEach(detach_dev);
    			div0_nodes.forEach(detach_dev);
    			t2 = claim_space(form_nodes);
    			div2 = claim_element(form_nodes, "DIV", { class: true });
    			var div2_nodes = children(div2);
    			div1 = claim_element(div2_nodes, "DIV", { class: true });
    			var div1_nodes = children(div1);

    			input0 = claim_element(div1_nodes, "INPUT", {
    				class: true,
    				type: true,
    				placeholder: true
    			});

    			t3 = claim_space(div1_nodes);
    			if (if_block0) if_block0.l(div1_nodes);
    			div1_nodes.forEach(detach_dev);
    			div2_nodes.forEach(detach_dev);
    			t4 = claim_space(form_nodes);
    			div5 = claim_element(form_nodes, "DIV", { class: true });
    			var div5_nodes = children(div5);
    			div3 = claim_element(div5_nodes, "DIV", { class: true });
    			var div3_nodes = children(div3);
    			claim_component(select0.$$.fragment, div3_nodes);
    			t5 = claim_space(div3_nodes);
    			if (if_block1) if_block1.l(div3_nodes);
    			div3_nodes.forEach(detach_dev);
    			t6 = claim_space(div5_nodes);
    			div4 = claim_element(div5_nodes, "DIV", { class: true });
    			var div4_nodes = children(div4);

    			input1 = claim_element(div4_nodes, "INPUT", {
    				class: true,
    				type: true,
    				placeholder: true
    			});

    			t7 = claim_space(div4_nodes);
    			if (if_block2) if_block2.l(div4_nodes);
    			div4_nodes.forEach(detach_dev);
    			div5_nodes.forEach(detach_dev);
    			t8 = claim_space(form_nodes);
    			div11 = claim_element(form_nodes, "DIV", { class: true });
    			var div11_nodes = children(div11);
    			div6 = claim_element(div11_nodes, "DIV", { class: true });
    			var div6_nodes = children(div6);
    			claim_component(select1.$$.fragment, div6_nodes);
    			t9 = claim_space(div6_nodes);
    			if (if_block3) if_block3.l(div6_nodes);
    			div6_nodes.forEach(detach_dev);
    			t10 = claim_space(div11_nodes);
    			div10 = claim_element(div11_nodes, "DIV", { class: true });
    			var div10_nodes = children(div10);
    			div9 = claim_element(div10_nodes, "DIV", { class: true });
    			var div9_nodes = children(div9);
    			div7 = claim_element(div9_nodes, "DIV", { class: true });
    			var div7_nodes = children(div7);
    			claim_component(checkbox.$$.fragment, div7_nodes);
    			div7_nodes.forEach(detach_dev);
    			t11 = claim_space(div9_nodes);
    			div8 = claim_element(div9_nodes, "DIV", { class: true });
    			var div8_nodes = children(div8);
    			label = claim_element(div8_nodes, "LABEL", {});
    			var label_nodes = children(label);
    			t12 = claim_text(label_nodes, "Rush?");
    			label_nodes.forEach(detach_dev);
    			div8_nodes.forEach(detach_dev);
    			div9_nodes.forEach(detach_dev);
    			div10_nodes.forEach(detach_dev);
    			div11_nodes.forEach(detach_dev);
    			t13 = claim_space(form_nodes);
    			div13 = claim_element(form_nodes, "DIV", { class: true });
    			var div13_nodes = children(div13);
    			div12 = claim_element(div13_nodes, "DIV", { class: true });
    			var div12_nodes = children(div12);
    			button0 = claim_element(div12_nodes, "BUTTON", { class: true, type: true });
    			var button0_nodes = children(button0);
    			t14 = claim_text(button0_nodes, "Add");
    			button0_nodes.forEach(detach_dev);
    			t15 = claim_space(div12_nodes);
    			button1 = claim_element(div12_nodes, "BUTTON", { class: true, type: true });
    			var button1_nodes = children(button1);
    			t16 = claim_text(button1_nodes, "Cancel");
    			button1_nodes.forEach(detach_dev);
    			div12_nodes.forEach(detach_dev);
    			div13_nodes.forEach(detach_dev);
    			form_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(h2, "class", "text-2xl my-6 font-semibold leading-tight");
    			add_location(h2, file$h, 100, 4, 2494);
    			add_location(div0, file$h, 99, 2, 2483);
    			attr_dev(input0, "class", "appearance-none block w-full text-gray-900 border\r\n        border-black-900 rounded py-3 px-4 leading-tight focus:outline-none\r\n        focus:bg-white focus:border-blue-600");
    			attr_dev(input0, "type", "text");
    			attr_dev(input0, "placeholder", "Order Name");
    			add_location(input0, file$h, 104, 6, 2674);
    			attr_dev(div1, "class", "w-full md:w-1/2 px-3 mb-6 md:mb-0");
    			add_location(div1, file$h, 103, 4, 2619);
    			attr_dev(div2, "class", "flex flex-wrap -mx-3 mb-6");
    			add_location(div2, file$h, 102, 2, 2574);
    			attr_dev(div3, "class", "w-full md:w-1/2 px-3 mb-6 md:mb-0");
    			add_location(div3, file$h, 118, 4, 3230);
    			attr_dev(input1, "class", "appearance-none block w-32 text-gray-900 border border-black-900\r\n        rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white\r\n        focus:border-gray-500");
    			attr_dev(input1, "type", "number");
    			attr_dev(input1, "placeholder", input1_placeholder_value = "$" + /*suggestedPrice*/ ctx[2]);
    			add_location(input1, file$h, 129, 6, 3671);
    			attr_dev(div4, "class", "w-full md:w-1/2 px-3");
    			add_location(div4, file$h, 128, 4, 3629);
    			attr_dev(div5, "class", "flex flex-wrap -mx-3 mb-6");
    			add_location(div5, file$h, 117, 2, 3185);
    			attr_dev(div6, "class", "w-full md:w-1/2 px-3 mb-6 md:mb-0");
    			add_location(div6, file$h, 143, 4, 4243);
    			attr_dev(div7, "class", "w-1/12> my-1");
    			add_location(div7, file$h, 155, 8, 4730);
    			add_location(label, file$h, 159, 10, 4890);
    			attr_dev(div8, "class", "w-1/12 my-1 mx-2 text-xl");
    			add_location(div8, file$h, 158, 8, 4840);
    			attr_dev(div9, "class", "flex mb-2");
    			add_location(div9, file$h, 154, 6, 4697);
    			attr_dev(div10, "class", "w-full md:w-1/2 px-3 mb-6 md:mb-0");
    			add_location(div10, file$h, 153, 4, 4642);
    			attr_dev(div11, "class", "flex flex-wrap -mx-3 mb-2");
    			add_location(div11, file$h, 142, 2, 4198);
    			attr_dev(button0, "class", "text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold\r\n        py-2 px-4 rounded-l shadow");
    			attr_dev(button0, "type", "button");
    			add_location(button0, file$h, 168, 6, 5134);
    			attr_dev(button1, "class", "text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold\r\n        py-2 px-4 rounded-r shadow");
    			attr_dev(button1, "type", "button");
    			add_location(button1, file$h, 175, 6, 5351);
    			attr_dev(div12, "class", "mt-2 px-2 xs:mt-0 items-center");
    			add_location(div12, file$h, 167, 4, 5082);
    			attr_dev(div13, "class", "px-5 py-5 bg-white border-t flex flex-col xs:flex-row items-center\r\n    xs:justify-between ");
    			add_location(div13, file$h, 164, 2, 4966);
    			attr_dev(form, "class", "container mx-auto my-48 w-full max-w-lg");
    			add_location(form, file$h, 98, 0, 2425);
    		},
    		m: function mount(target, anchor) {
    			info.block.m(target, info.anchor = anchor);
    			info.mount = () => t0.parentNode;
    			info.anchor = t0;
    			insert_dev(target, t0, anchor);
    			insert_dev(target, form, anchor);
    			append_dev(form, div0);
    			append_dev(div0, h2);
    			append_dev(h2, t1);
    			append_dev(form, t2);
    			append_dev(form, div2);
    			append_dev(div2, div1);
    			append_dev(div1, input0);
    			set_input_value(input0, /*orderName*/ ctx[1]);
    			append_dev(div1, t3);
    			if (if_block0) if_block0.m(div1, null);
    			append_dev(form, t4);
    			append_dev(form, div5);
    			append_dev(div5, div3);
    			mount_component(select0, div3, null);
    			append_dev(div3, t5);
    			if (if_block1) if_block1.m(div3, null);
    			append_dev(div5, t6);
    			append_dev(div5, div4);
    			append_dev(div4, input1);
    			set_input_value(input1, /*price*/ ctx[8]);
    			append_dev(div4, t7);
    			if (if_block2) if_block2.m(div4, null);
    			append_dev(form, t8);
    			append_dev(form, div11);
    			append_dev(div11, div6);
    			mount_component(select1, div6, null);
    			append_dev(div6, t9);
    			if (if_block3) if_block3.m(div6, null);
    			append_dev(div11, t10);
    			append_dev(div11, div10);
    			append_dev(div10, div9);
    			append_dev(div9, div7);
    			mount_component(checkbox, div7, null);
    			append_dev(div9, t11);
    			append_dev(div9, div8);
    			append_dev(div8, label);
    			append_dev(label, t12);
    			append_dev(form, t13);
    			append_dev(form, div13);
    			append_dev(div13, div12);
    			append_dev(div12, button0);
    			append_dev(button0, t14);
    			append_dev(div12, t15);
    			append_dev(div12, button1);
    			append_dev(button1, t16);
    			current = true;

    			if (!mounted) {
    				dispose = [
    					listen_dev(window, "keydown", /*handleKeydown*/ ctx[20], false, false, false),
    					listen_dev(input0, "input", /*input0_input_handler*/ ctx[26]),
    					listen_dev(input0, "focus", /*focus_handler*/ ctx[27], false, false, false),
    					listen_dev(input1, "input", /*input1_input_handler*/ ctx[30]),
    					listen_dev(input1, "focus", /*focus_handler_2*/ ctx[31], false, false, false),
    					listen_dev(
    						button0,
    						"click",
    						function () {
    							if (is_function(/*submit*/ ctx[5])) /*submit*/ ctx[5].apply(this, arguments);
    						},
    						false,
    						false,
    						false
    					),
    					listen_dev(
    						button1,
    						"click",
    						function () {
    							if (is_function(/*cancel*/ ctx[6])) /*cancel*/ ctx[6].apply(this, arguments);
    						},
    						false,
    						false,
    						false
    					)
    				];

    				mounted = true;
    			}
    		},
    		p: function update(new_ctx, dirty) {
    			ctx = new_ctx;
    			info.ctx = ctx;
    			dirty[0] & /*allPromises*/ 2048 && promise !== (promise = /*allPromises*/ ctx[11]) && handle_promise(promise, info);
    			if (!current || dirty[0] & /*title*/ 128) set_data_dev(t1, /*title*/ ctx[7]);

    			if (dirty[0] & /*orderName*/ 2 && input0.value !== /*orderName*/ ctx[1]) {
    				set_input_value(input0, /*orderName*/ ctx[1]);
    			}

    			if (/*isOrderNameDirty*/ ctx[12] && /*isOrderNameEmpty*/ ctx[18]) {
    				if (if_block0) ; else {
    					if_block0 = create_if_block_3$3(ctx);
    					if_block0.c();
    					if_block0.m(div1, null);
    				}
    			} else if (if_block0) {
    				if_block0.d(1);
    				if_block0 = null;
    			}

    			const select0_changes = {};
    			if (dirty[0] & /*clientsData*/ 512) select0_changes.items = /*clientsData*/ ctx[9];

    			if (!updating_selectedItemId && dirty[0] & /*selectedClient*/ 8) {
    				updating_selectedItemId = true;
    				select0_changes.selectedItemId = /*selectedClient*/ ctx[3];
    				add_flush_callback(() => updating_selectedItemId = false);
    			}

    			select0.$set(select0_changes);

    			if (/*isClientSelectDirty*/ ctx[14] && /*isClientEmpty*/ ctx[17]) {
    				if (if_block1) ; else {
    					if_block1 = create_if_block_2$3(ctx);
    					if_block1.c();
    					if_block1.m(div3, null);
    				}
    			} else if (if_block1) {
    				if_block1.d(1);
    				if_block1 = null;
    			}

    			if (!current || dirty[0] & /*suggestedPrice*/ 4 && input1_placeholder_value !== (input1_placeholder_value = "$" + /*suggestedPrice*/ ctx[2])) {
    				attr_dev(input1, "placeholder", input1_placeholder_value);
    			}

    			if (dirty[0] & /*price*/ 256 && to_number(input1.value) !== /*price*/ ctx[8]) {
    				set_input_value(input1, /*price*/ ctx[8]);
    			}

    			if (dirty[0] & /*isPriceDirty, isPriceEmpty, suggestedPrice*/ 73732) show_if = /*isPriceDirty*/ ctx[13] && /*isPriceEmpty*/ ctx[16] && isNaN(/*suggestedPrice*/ ctx[2]);

    			if (show_if) {
    				if (if_block2) ; else {
    					if_block2 = create_if_block_1$4(ctx);
    					if_block2.c();
    					if_block2.m(div4, null);
    				}
    			} else if (if_block2) {
    				if_block2.d(1);
    				if_block2 = null;
    			}

    			const select1_changes = {};
    			if (dirty[0] & /*vendorsData*/ 1024) select1_changes.items = /*vendorsData*/ ctx[10];

    			if (!updating_selectedItemId_1 && dirty[0] & /*selectedVendor*/ 16) {
    				updating_selectedItemId_1 = true;
    				select1_changes.selectedItemId = /*selectedVendor*/ ctx[4];
    				add_flush_callback(() => updating_selectedItemId_1 = false);
    			}

    			select1.$set(select1_changes);

    			if (/*isVendorSelectDirty*/ ctx[15] && /*isVendorEmpty*/ ctx[19]) {
    				if (if_block3) ; else {
    					if_block3 = create_if_block$7(ctx);
    					if_block3.c();
    					if_block3.m(div6, null);
    				}
    			} else if (if_block3) {
    				if_block3.d(1);
    				if_block3 = null;
    			}

    			const checkbox_changes = {};

    			if (!updating_checked && dirty[0] & /*rush*/ 1) {
    				updating_checked = true;
    				checkbox_changes.checked = /*rush*/ ctx[0];
    				add_flush_callback(() => updating_checked = false);
    			}

    			checkbox.$set(checkbox_changes);
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(info.block);
    			transition_in(select0.$$.fragment, local);
    			transition_in(select1.$$.fragment, local);
    			transition_in(checkbox.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			for (let i = 0; i < 3; i += 1) {
    				const block = info.blocks[i];
    				transition_out(block);
    			}

    			transition_out(select0.$$.fragment, local);
    			transition_out(select1.$$.fragment, local);
    			transition_out(checkbox.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			info.block.d(detaching);
    			info.token = null;
    			info = null;
    			if (detaching) detach_dev(t0);
    			if (detaching) detach_dev(form);
    			if (if_block0) if_block0.d();
    			destroy_component(select0);
    			if (if_block1) if_block1.d();
    			if (if_block2) if_block2.d();
    			destroy_component(select1);
    			if (if_block3) if_block3.d();
    			destroy_component(checkbox);
    			mounted = false;
    			run_all(dispose);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$l.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$l($$self, $$props, $$invalidate) {
    	let { submit } = $$props;
    	let { cancel = () => $$invalidate(21, showForm = false) } = $$props;
    	let { showForm = false } = $$props;
    	let { rush } = $$props;
    	let { title = "Form" } = $$props;
    	let { orderName } = $$props;
    	let { suggestedPrice } = $$props;
    	let price;
    	let clientsData;
    	let vendorsData;
    	let pricesData;
    	let isMounted;
    	let allPromises;
    	let { isFormInvalid } = $$props;
    	let isOrderNameDirty = false;
    	let isPriceDirty = false;
    	let isClientSelectDirty = false;
    	let isVendorSelectDirty = false;

    	// validation portion complete
    	const fetchData = () => {
    		if (isMounted) {
    			let fetchClients = getData("http://localhost/doc-api/entity/read/client");
    			let fetchVendors = getData("http://localhost/doc-api/entity/read/vendor");
    			let fetchPrices = getData("http://localhost/doc-api/client/price");
    			$$invalidate(11, allPromises = Promise.all([fetchClients, fetchVendors, fetchPrices]));

    			(async function () {
    				$$invalidate(9, clientsData = await fetchClients);
    				$$invalidate(10, vendorsData = await fetchVendors);
    				$$invalidate(23, pricesData = await fetchPrices);
    			})();
    		}
    	};

    	let { selectedClient } = $$props;
    	let { selectedVendor } = $$props;

    	const handleKeydown = e => {
    		if (e.key === "Escape") {
    			cancel();
    		}
    	};

    	onMount(() => {
    		isMounted = true;
    		fetchData();
    	});

    	onDestroy(() => {
    		isMounted = false;
    	});

    	const writable_props = [
    		"submit",
    		"cancel",
    		"showForm",
    		"rush",
    		"title",
    		"orderName",
    		"suggestedPrice",
    		"isFormInvalid",
    		"selectedClient",
    		"selectedVendor"
    	];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console_1$2.warn(`<OrderForm> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("OrderForm", $$slots, []);

    	function input0_input_handler() {
    		orderName = this.value;
    		$$invalidate(1, orderName);
    	}

    	const focus_handler = () => $$invalidate(12, isOrderNameDirty = true);

    	function select0_selectedItemId_binding(value) {
    		selectedClient = value;
    		$$invalidate(3, selectedClient);
    	}

    	const focus_handler_1 = () => $$invalidate(14, isClientSelectDirty = true);

    	function input1_input_handler() {
    		price = to_number(this.value);
    		$$invalidate(8, price);
    	}

    	const focus_handler_2 = () => $$invalidate(13, isPriceDirty = true);

    	function select1_selectedItemId_binding(value) {
    		selectedVendor = value;
    		$$invalidate(4, selectedVendor);
    	}

    	const focus_handler_3 = () => $$invalidate(15, isVendorSelectDirty = true);

    	function checkbox_checked_binding(value) {
    		rush = value;
    		$$invalidate(0, rush);
    	}

    	$$self.$set = $$props => {
    		if ("submit" in $$props) $$invalidate(5, submit = $$props.submit);
    		if ("cancel" in $$props) $$invalidate(6, cancel = $$props.cancel);
    		if ("showForm" in $$props) $$invalidate(21, showForm = $$props.showForm);
    		if ("rush" in $$props) $$invalidate(0, rush = $$props.rush);
    		if ("title" in $$props) $$invalidate(7, title = $$props.title);
    		if ("orderName" in $$props) $$invalidate(1, orderName = $$props.orderName);
    		if ("suggestedPrice" in $$props) $$invalidate(2, suggestedPrice = $$props.suggestedPrice);
    		if ("isFormInvalid" in $$props) $$invalidate(22, isFormInvalid = $$props.isFormInvalid);
    		if ("selectedClient" in $$props) $$invalidate(3, selectedClient = $$props.selectedClient);
    		if ("selectedVendor" in $$props) $$invalidate(4, selectedVendor = $$props.selectedVendor);
    	};

    	$$self.$capture_state = () => ({
    		onMount,
    		onDestroy,
    		Checkbox,
    		Select,
    		Spinner,
    		getData,
    		submit,
    		cancel,
    		showForm,
    		rush,
    		title,
    		orderName,
    		suggestedPrice,
    		price,
    		clientsData,
    		vendorsData,
    		pricesData,
    		isMounted,
    		allPromises,
    		isFormInvalid,
    		isOrderNameDirty,
    		isPriceDirty,
    		isClientSelectDirty,
    		isVendorSelectDirty,
    		fetchData,
    		selectedClient,
    		selectedVendor,
    		handleKeydown,
    		isPriceEmpty,
    		isClientEmpty,
    		isOrderNameEmpty,
    		isVendorEmpty
    	});

    	$$self.$inject_state = $$props => {
    		if ("submit" in $$props) $$invalidate(5, submit = $$props.submit);
    		if ("cancel" in $$props) $$invalidate(6, cancel = $$props.cancel);
    		if ("showForm" in $$props) $$invalidate(21, showForm = $$props.showForm);
    		if ("rush" in $$props) $$invalidate(0, rush = $$props.rush);
    		if ("title" in $$props) $$invalidate(7, title = $$props.title);
    		if ("orderName" in $$props) $$invalidate(1, orderName = $$props.orderName);
    		if ("suggestedPrice" in $$props) $$invalidate(2, suggestedPrice = $$props.suggestedPrice);
    		if ("price" in $$props) $$invalidate(8, price = $$props.price);
    		if ("clientsData" in $$props) $$invalidate(9, clientsData = $$props.clientsData);
    		if ("vendorsData" in $$props) $$invalidate(10, vendorsData = $$props.vendorsData);
    		if ("pricesData" in $$props) $$invalidate(23, pricesData = $$props.pricesData);
    		if ("isMounted" in $$props) isMounted = $$props.isMounted;
    		if ("allPromises" in $$props) $$invalidate(11, allPromises = $$props.allPromises);
    		if ("isFormInvalid" in $$props) $$invalidate(22, isFormInvalid = $$props.isFormInvalid);
    		if ("isOrderNameDirty" in $$props) $$invalidate(12, isOrderNameDirty = $$props.isOrderNameDirty);
    		if ("isPriceDirty" in $$props) $$invalidate(13, isPriceDirty = $$props.isPriceDirty);
    		if ("isClientSelectDirty" in $$props) $$invalidate(14, isClientSelectDirty = $$props.isClientSelectDirty);
    		if ("isVendorSelectDirty" in $$props) $$invalidate(15, isVendorSelectDirty = $$props.isVendorSelectDirty);
    		if ("selectedClient" in $$props) $$invalidate(3, selectedClient = $$props.selectedClient);
    		if ("selectedVendor" in $$props) $$invalidate(4, selectedVendor = $$props.selectedVendor);
    		if ("isPriceEmpty" in $$props) $$invalidate(16, isPriceEmpty = $$props.isPriceEmpty);
    		if ("isClientEmpty" in $$props) $$invalidate(17, isClientEmpty = $$props.isClientEmpty);
    		if ("isOrderNameEmpty" in $$props) $$invalidate(18, isOrderNameEmpty = $$props.isOrderNameEmpty);
    		if ("isVendorEmpty" in $$props) $$invalidate(19, isVendorEmpty = $$props.isVendorEmpty);
    	};

    	let isOrderNameEmpty;
    	let isPriceEmpty;
    	let isClientEmpty;
    	let isVendorEmpty;

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	$$self.$$.update = () => {
    		if ($$self.$$.dirty[0] & /*price*/ 256) {
    			 $$invalidate(16, isPriceEmpty = !price || price.length < 1 ? true : false);
    		}

    		if ($$self.$$.dirty[0] & /*selectedClient*/ 8) {
    			 $$invalidate(17, isClientEmpty = selectedClient == null ? true : false);
    		}

    		if ($$self.$$.dirty[0] & /*isPriceEmpty, price, isClientEmpty, pricesData, selectedClient*/ 8585480) {
    			 if (!isPriceEmpty) {
    				$$invalidate(2, suggestedPrice = price);
    			} else if (!isClientEmpty && typeof pricesData[selectedClient] !== "undefined") {
    				$$invalidate(2, suggestedPrice = pricesData[selectedClient]);
    			} else {
    				$$invalidate(2, suggestedPrice = " Price");
    			}
    		}

    		if ($$self.$$.dirty[0] & /*suggestedPrice*/ 4) {
    			 console.log("Price is now: " + suggestedPrice);
    		}

    		if ($$self.$$.dirty[0] & /*orderName*/ 2) {
    			 $$invalidate(18, isOrderNameEmpty = orderName.length < 1 ? true : false);
    		}

    		if ($$self.$$.dirty[0] & /*selectedVendor*/ 16) {
    			 $$invalidate(19, isVendorEmpty = selectedVendor == null ? true : false);
    		}

    		if ($$self.$$.dirty[0] & /*isOrderNameEmpty, suggestedPrice, isClientEmpty, isVendorEmpty*/ 917508) {
    			 $$invalidate(22, isFormInvalid = isOrderNameEmpty || isNaN(suggestedPrice) || isClientEmpty || isVendorEmpty);
    		}
    	};

    	return [
    		rush,
    		orderName,
    		suggestedPrice,
    		selectedClient,
    		selectedVendor,
    		submit,
    		cancel,
    		title,
    		price,
    		clientsData,
    		vendorsData,
    		allPromises,
    		isOrderNameDirty,
    		isPriceDirty,
    		isClientSelectDirty,
    		isVendorSelectDirty,
    		isPriceEmpty,
    		isClientEmpty,
    		isOrderNameEmpty,
    		isVendorEmpty,
    		handleKeydown,
    		showForm,
    		isFormInvalid,
    		pricesData,
    		isMounted,
    		fetchData,
    		input0_input_handler,
    		focus_handler,
    		select0_selectedItemId_binding,
    		focus_handler_1,
    		input1_input_handler,
    		focus_handler_2,
    		select1_selectedItemId_binding,
    		focus_handler_3,
    		checkbox_checked_binding
    	];
    }

    class OrderForm extends SvelteComponentDev {
    	constructor(options) {
    		super(options);

    		init(
    			this,
    			options,
    			instance$l,
    			create_fragment$l,
    			safe_not_equal,
    			{
    				submit: 5,
    				cancel: 6,
    				showForm: 21,
    				rush: 0,
    				title: 7,
    				orderName: 1,
    				suggestedPrice: 2,
    				isFormInvalid: 22,
    				selectedClient: 3,
    				selectedVendor: 4
    			},
    			[-1, -1]
    		);

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "OrderForm",
    			options,
    			id: create_fragment$l.name
    		});

    		const { ctx } = this.$$;
    		const props = options.props || {};

    		if (/*submit*/ ctx[5] === undefined && !("submit" in props)) {
    			console_1$2.warn("<OrderForm> was created without expected prop 'submit'");
    		}

    		if (/*rush*/ ctx[0] === undefined && !("rush" in props)) {
    			console_1$2.warn("<OrderForm> was created without expected prop 'rush'");
    		}

    		if (/*orderName*/ ctx[1] === undefined && !("orderName" in props)) {
    			console_1$2.warn("<OrderForm> was created without expected prop 'orderName'");
    		}

    		if (/*suggestedPrice*/ ctx[2] === undefined && !("suggestedPrice" in props)) {
    			console_1$2.warn("<OrderForm> was created without expected prop 'suggestedPrice'");
    		}

    		if (/*isFormInvalid*/ ctx[22] === undefined && !("isFormInvalid" in props)) {
    			console_1$2.warn("<OrderForm> was created without expected prop 'isFormInvalid'");
    		}

    		if (/*selectedClient*/ ctx[3] === undefined && !("selectedClient" in props)) {
    			console_1$2.warn("<OrderForm> was created without expected prop 'selectedClient'");
    		}

    		if (/*selectedVendor*/ ctx[4] === undefined && !("selectedVendor" in props)) {
    			console_1$2.warn("<OrderForm> was created without expected prop 'selectedVendor'");
    		}
    	}

    	get submit() {
    		throw new Error("<OrderForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set submit(value) {
    		throw new Error("<OrderForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get cancel() {
    		throw new Error("<OrderForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set cancel(value) {
    		throw new Error("<OrderForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get showForm() {
    		throw new Error("<OrderForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set showForm(value) {
    		throw new Error("<OrderForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get rush() {
    		throw new Error("<OrderForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set rush(value) {
    		throw new Error("<OrderForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get title() {
    		throw new Error("<OrderForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set title(value) {
    		throw new Error("<OrderForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get orderName() {
    		throw new Error("<OrderForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set orderName(value) {
    		throw new Error("<OrderForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get suggestedPrice() {
    		throw new Error("<OrderForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set suggestedPrice(value) {
    		throw new Error("<OrderForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get isFormInvalid() {
    		throw new Error("<OrderForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set isFormInvalid(value) {
    		throw new Error("<OrderForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get selectedClient() {
    		throw new Error("<OrderForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set selectedClient(value) {
    		throw new Error("<OrderForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	get selectedVendor() {
    		throw new Error("<OrderForm>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set selectedVendor(value) {
    		throw new Error("<OrderForm>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}
    }

    var columns$2 = [
        // Array of objects
        {
            label: "Serial", // Column name
            field: "serial", // Field name from row
            numeric: true, // Affects sorting
            html: false // Escapes output if false.
        },
        {
            label: "Name", // Column name
            field: "name", // Field name from row
            numeric: false, // Affects sorting
            html: false // Escapes output if false.
        },
        {
            label: "Price",
            field: function (data) {
                return "$" + data.price;
            },
            numeric: false,
            html: true
        },
        {
            label: "Client",
            field: "clientname",
            numeric: false,
            html: false
        },
        {
            label: "Vendor",
            field: "vendorname",
            numeric: false,
            html: false
        },
        {
            label: "Time",
            field: "date",
            numeric: false,
            html: false
        },
        {
            label: "Status",
            field: function (data) {
                return (
                    '<button name="statusChangeBtn" class="outline-none">' +
                    data.statusInfo +
                    "</button>"
                );
            },
            numeric: false,
            html: true
        },
        {
            label: "Status",
            field: "statusInfo",
            numeric: true,
            html: false
        },
        {
            label: "Action",
            field: function (data) {
                return (
                    '<div class="py-2">' +
                    '<Button name="editOrderBtn" class="text-sm mr-2 shadow bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded">Edit</Button>'
                    +
                    '<Button name="deleteOrderBtn" class="text-sm mr-2 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 shadow rounded">Delete</Button>'
                    + '</div>'
                );
            },
            numeric: false,
            html: true
        }
    ];

    /* src\routes\Orders.svelte generated by Svelte v3.23.0 */

    const { console: console_1$3 } = globals;
    const file$i = "src\\routes\\Orders.svelte";

    // (1:0) <script>    import { onMount, onDestroy }
    function create_catch_block$4(ctx) {
    	const block = {
    		c: noop,
    		l: noop,
    		m: noop,
    		i: noop,
    		o: noop,
    		d: noop
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_catch_block$4.name,
    		type: "catch",
    		source: "(1:0) <script>    import { onMount, onDestroy }",
    		ctx
    	});

    	return block;
    }

    // (1:0) <script>    import { onMount, onDestroy }
    function create_then_block$4(ctx) {
    	const block = {
    		c: noop,
    		l: noop,
    		m: noop,
    		i: noop,
    		o: noop,
    		d: noop
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_then_block$4.name,
    		type: "then",
    		source: "(1:0) <script>    import { onMount, onDestroy }",
    		ctx
    	});

    	return block;
    }

    // (115:22)       <Spinner />    {/await}
    function create_pending_block$4(ctx) {
    	let current;
    	const spinner = new Spinner({ $$inline: true });

    	const block = {
    		c: function create() {
    			create_component(spinner.$$.fragment);
    		},
    		l: function claim(nodes) {
    			claim_component(spinner.$$.fragment, nodes);
    		},
    		m: function mount(target, anchor) {
    			mount_component(spinner, target, anchor);
    			current = true;
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(spinner.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(spinner.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			destroy_component(spinner, detaching);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_pending_block$4.name,
    		type: "pending",
    		source: "(115:22)       <Spinner />    {/await}",
    		ctx
    	});

    	return block;
    }

    // (137:2) {:else}
    function create_else_block$3(ctx) {
    	let div;
    	let updating_orderName;
    	let updating_suggestedPrice;
    	let updating_selectedClient;
    	let updating_selectedVendor;
    	let updating_rush;
    	let updating_isFormInvalid;
    	let updating_showForm;
    	let current;

    	function form_orderName_binding(value) {
    		/*form_orderName_binding*/ ctx[20].call(null, value);
    	}

    	function form_suggestedPrice_binding(value) {
    		/*form_suggestedPrice_binding*/ ctx[21].call(null, value);
    	}

    	function form_selectedClient_binding(value) {
    		/*form_selectedClient_binding*/ ctx[22].call(null, value);
    	}

    	function form_selectedVendor_binding(value) {
    		/*form_selectedVendor_binding*/ ctx[23].call(null, value);
    	}

    	function form_rush_binding(value) {
    		/*form_rush_binding*/ ctx[24].call(null, value);
    	}

    	function form_isFormInvalid_binding(value) {
    		/*form_isFormInvalid_binding*/ ctx[25].call(null, value);
    	}

    	function form_showForm_binding(value) {
    		/*form_showForm_binding*/ ctx[26].call(null, value);
    	}

    	let form_props = {
    		submit: /*submit*/ ctx[11],
    		title: /*formTitle*/ ctx[8]
    	};

    	if (/*orderName*/ ctx[1] !== void 0) {
    		form_props.orderName = /*orderName*/ ctx[1];
    	}

    	if (/*price*/ ctx[2] !== void 0) {
    		form_props.suggestedPrice = /*price*/ ctx[2];
    	}

    	if (/*selectedClient*/ ctx[3] !== void 0) {
    		form_props.selectedClient = /*selectedClient*/ ctx[3];
    	}

    	if (/*selectedVendor*/ ctx[4] !== void 0) {
    		form_props.selectedVendor = /*selectedVendor*/ ctx[4];
    	}

    	if (/*rush*/ ctx[5] !== void 0) {
    		form_props.rush = /*rush*/ ctx[5];
    	}

    	if (/*isFormInvalid*/ ctx[9] !== void 0) {
    		form_props.isFormInvalid = /*isFormInvalid*/ ctx[9];
    	}

    	if (/*showForm*/ ctx[0] !== void 0) {
    		form_props.showForm = /*showForm*/ ctx[0];
    	}

    	const form = new OrderForm({ props: form_props, $$inline: true });
    	binding_callbacks.push(() => bind(form, "orderName", form_orderName_binding));
    	binding_callbacks.push(() => bind(form, "suggestedPrice", form_suggestedPrice_binding));
    	binding_callbacks.push(() => bind(form, "selectedClient", form_selectedClient_binding));
    	binding_callbacks.push(() => bind(form, "selectedVendor", form_selectedVendor_binding));
    	binding_callbacks.push(() => bind(form, "rush", form_rush_binding));
    	binding_callbacks.push(() => bind(form, "isFormInvalid", form_isFormInvalid_binding));
    	binding_callbacks.push(() => bind(form, "showForm", form_showForm_binding));

    	const block = {
    		c: function create() {
    			div = element("div");
    			create_component(form.$$.fragment);
    			this.h();
    		},
    		l: function claim(nodes) {
    			div = claim_element(nodes, "DIV", {});
    			var div_nodes = children(div);
    			claim_component(form.$$.fragment, div_nodes);
    			div_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			add_location(div, file$i, 137, 4, 3351);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div, anchor);
    			mount_component(form, div, null);
    			current = true;
    		},
    		p: function update(ctx, dirty) {
    			const form_changes = {};
    			if (dirty & /*formTitle*/ 256) form_changes.title = /*formTitle*/ ctx[8];

    			if (!updating_orderName && dirty & /*orderName*/ 2) {
    				updating_orderName = true;
    				form_changes.orderName = /*orderName*/ ctx[1];
    				add_flush_callback(() => updating_orderName = false);
    			}

    			if (!updating_suggestedPrice && dirty & /*price*/ 4) {
    				updating_suggestedPrice = true;
    				form_changes.suggestedPrice = /*price*/ ctx[2];
    				add_flush_callback(() => updating_suggestedPrice = false);
    			}

    			if (!updating_selectedClient && dirty & /*selectedClient*/ 8) {
    				updating_selectedClient = true;
    				form_changes.selectedClient = /*selectedClient*/ ctx[3];
    				add_flush_callback(() => updating_selectedClient = false);
    			}

    			if (!updating_selectedVendor && dirty & /*selectedVendor*/ 16) {
    				updating_selectedVendor = true;
    				form_changes.selectedVendor = /*selectedVendor*/ ctx[4];
    				add_flush_callback(() => updating_selectedVendor = false);
    			}

    			if (!updating_rush && dirty & /*rush*/ 32) {
    				updating_rush = true;
    				form_changes.rush = /*rush*/ ctx[5];
    				add_flush_callback(() => updating_rush = false);
    			}

    			if (!updating_isFormInvalid && dirty & /*isFormInvalid*/ 512) {
    				updating_isFormInvalid = true;
    				form_changes.isFormInvalid = /*isFormInvalid*/ ctx[9];
    				add_flush_callback(() => updating_isFormInvalid = false);
    			}

    			if (!updating_showForm && dirty & /*showForm*/ 1) {
    				updating_showForm = true;
    				form_changes.showForm = /*showForm*/ ctx[0];
    				add_flush_callback(() => updating_showForm = false);
    			}

    			form.$set(form_changes);
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(form.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(form.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div);
    			destroy_component(form);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_else_block$3.name,
    		type: "else",
    		source: "(137:2) {:else}",
    		ctx
    	});

    	return block;
    }

    // (119:2) {#if !showForm}
    function create_if_block$8(ctx) {
    	let div;
    	let div_transition;
    	let current;

    	const datatable = new DataTable({
    			props: {
    				title: "Orders",
    				rows: /*ordersData*/ ctx[7],
    				columns: columns$2,
    				process: "local",
    				columnToCustomize: "status",
    				customizedTargetColor: {
    					Pending: "yellow",
    					Rush: "orange",
    					Completed: "green",
    					Overdue: "red"
    				},
    				$$slots: { default: [create_default_slot$8] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	datatable.$on("row-click", /*handleRowClick*/ ctx[12]);

    	const block = {
    		c: function create() {
    			div = element("div");
    			create_component(datatable.$$.fragment);
    			this.h();
    		},
    		l: function claim(nodes) {
    			div = claim_element(nodes, "DIV", {});
    			var div_nodes = children(div);
    			claim_component(datatable.$$.fragment, div_nodes);
    			div_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			add_location(div, file$i, 119, 4, 2733);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div, anchor);
    			mount_component(datatable, div, null);
    			current = true;
    		},
    		p: function update(ctx, dirty) {
    			const datatable_changes = {};
    			if (dirty & /*ordersData*/ 128) datatable_changes.rows = /*ordersData*/ ctx[7];

    			if (dirty & /*$$scope*/ 134217728) {
    				datatable_changes.$$scope = { dirty, ctx };
    			}

    			datatable.$set(datatable_changes);
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(datatable.$$.fragment, local);

    			add_render_callback(() => {
    				if (!div_transition) div_transition = create_bidirectional_transition(div, slide, { duration: 100 }, true);
    				div_transition.run(1);
    			});

    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(datatable.$$.fragment, local);
    			if (!div_transition) div_transition = create_bidirectional_transition(div, slide, { duration: 100 }, false);
    			div_transition.run(0);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div);
    			destroy_component(datatable);
    			if (detaching && div_transition) div_transition.end();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_if_block$8.name,
    		type: "if",
    		source: "(119:2) {#if !showForm}",
    		ctx
    	});

    	return block;
    }

    // (121:6) <Datatable          title="Orders"          rows="{ordersData}"          {columns}          process="local"          on:row-click="{handleRowClick}"          columnToCustomize="status"          customizedTargetColor="{{ Pending: 'yellow', Rush: 'orange', Completed: 'green', Overdue: 'red' }}">
    function create_default_slot$8(ctx) {
    	let button;
    	let t;
    	let mounted;
    	let dispose;

    	const block = {
    		c: function create() {
    			button = element("button");
    			t = text("Add new design");
    			this.h();
    		},
    		l: function claim(nodes) {
    			button = claim_element(nodes, "BUTTON", { class: true });
    			var button_nodes = children(button);
    			t = claim_text(button_nodes, "Add new design");
    			button_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(button, "class", "text-sm bg-gray-300 hover:bg-gray-400 text-gray-800\r\n          font-semibold shadow py-2 px-4 rounded");
    			add_location(button, file$i, 128, 8, 3089);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, button, anchor);
    			append_dev(button, t);

    			if (!mounted) {
    				dispose = listen_dev(button, "click", /*handleNewOrder*/ ctx[13], false, false, false);
    				mounted = true;
    			}
    		},
    		p: noop,
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(button);
    			mounted = false;
    			dispose();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot$8.name,
    		type: "slot",
    		source: "(121:6) <Datatable          title=\\\"Orders\\\"          rows=\\\"{ordersData}\\\"          {columns}          process=\\\"local\\\"          on:row-click=\\\"{handleRowClick}\\\"          columnToCustomize=\\\"status\\\"          customizedTargetColor=\\\"{{ Pending: 'yellow', Rush: 'orange', Completed: 'green', Overdue: 'red' }}\\\">",
    		ctx
    	});

    	return block;
    }

    function create_fragment$m(ctx) {
    	let t0;
    	let div;
    	let promise;
    	let t1;
    	let current_block_type_index;
    	let if_block;
    	let current;
    	let mounted;
    	let dispose;
    	const tailwindcss = new Tailwindcss({ $$inline: true });

    	let info = {
    		ctx,
    		current: null,
    		token: null,
    		pending: create_pending_block$4,
    		then: create_then_block$4,
    		catch: create_catch_block$4,
    		blocks: [,,,]
    	};

    	handle_promise(promise = /*fetchOrders*/ ctx[6], info);
    	const if_block_creators = [create_if_block$8, create_else_block$3];
    	const if_blocks = [];

    	function select_block_type(ctx, dirty) {
    		if (!/*showForm*/ ctx[0]) return 0;
    		return 1;
    	}

    	current_block_type_index = select_block_type(ctx);
    	if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);

    	const block = {
    		c: function create() {
    			create_component(tailwindcss.$$.fragment);
    			t0 = space();
    			div = element("div");
    			info.block.c();
    			t1 = space();
    			if_block.c();
    			this.h();
    		},
    		l: function claim(nodes) {
    			claim_component(tailwindcss.$$.fragment, nodes);
    			t0 = claim_space(nodes);
    			div = claim_element(nodes, "DIV", {});
    			var div_nodes = children(div);
    			info.block.l(div_nodes);
    			t1 = claim_space(div_nodes);
    			if_block.l(div_nodes);
    			div_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			add_location(div, file$i, 113, 0, 2648);
    		},
    		m: function mount(target, anchor) {
    			mount_component(tailwindcss, target, anchor);
    			insert_dev(target, t0, anchor);
    			insert_dev(target, div, anchor);
    			info.block.m(div, info.anchor = null);
    			info.mount = () => div;
    			info.anchor = t1;
    			append_dev(div, t1);
    			if_blocks[current_block_type_index].m(div, null);
    			current = true;

    			if (!mounted) {
    				dispose = listen_dev(window, "keydown", /*handleKeydown*/ ctx[10], false, false, false);
    				mounted = true;
    			}
    		},
    		p: function update(new_ctx, [dirty]) {
    			ctx = new_ctx;
    			info.ctx = ctx;
    			dirty & /*fetchOrders*/ 64 && promise !== (promise = /*fetchOrders*/ ctx[6]) && handle_promise(promise, info);
    			let previous_block_index = current_block_type_index;
    			current_block_type_index = select_block_type(ctx);

    			if (current_block_type_index === previous_block_index) {
    				if_blocks[current_block_type_index].p(ctx, dirty);
    			} else {
    				group_outros();

    				transition_out(if_blocks[previous_block_index], 1, 1, () => {
    					if_blocks[previous_block_index] = null;
    				});

    				check_outros();
    				if_block = if_blocks[current_block_type_index];

    				if (!if_block) {
    					if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);
    					if_block.c();
    				}

    				transition_in(if_block, 1);
    				if_block.m(div, null);
    			}
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(tailwindcss.$$.fragment, local);
    			transition_in(info.block);
    			transition_in(if_block);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(tailwindcss.$$.fragment, local);

    			for (let i = 0; i < 3; i += 1) {
    				const block = info.blocks[i];
    				transition_out(block);
    			}

    			transition_out(if_block);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			destroy_component(tailwindcss, detaching);
    			if (detaching) detach_dev(t0);
    			if (detaching) detach_dev(div);
    			info.block.d();
    			info.token = null;
    			info = null;
    			if_blocks[current_block_type_index].d();
    			mounted = false;
    			dispose();
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$m.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$m($$self, $$props, $$invalidate) {
    	let showForm = false;
    	let orderName;
    	let price;
    	let selectedClient;
    	let selectedVendor;
    	let rush;
    	let fetchOrders;
    	let ordersData;
    	let isMounted;
    	let formTitle = "Add Order";
    	let postURL;
    	let isFormInvalid;
    	let body;

    	const clearFormInputs = () => {
    		$$invalidate(1, orderName = "");
    		$$invalidate(2, price = "");
    		$$invalidate(3, selectedClient = null);
    		$$invalidate(4, selectedVendor = null);
    		$$invalidate(5, rush = false);
    	};

    	const prepareBody = () => {
    		$$invalidate(16, body = {
    			name: orderName,
    			price,
    			clientid: selectedClient,
    			vendorid: selectedVendor,
    			rush
    		});
    	};

    	const fetchData = () => {
    		if (isMounted) {
    			$$invalidate(6, fetchOrders = getData("http://localhost/doc-api/order/read"));

    			(async function () {
    				$$invalidate(7, ordersData = await fetchOrders);
    			})();
    		}
    	};

    	const handleKeydown = e => {
    		if (e.key === "a" && e.altKey) {
    			$$invalidate(0, showForm = true);
    		}
    	};

    	let submit = () => {
    		if (isFormInvalid) return;
    		prepareBody();

    		if (isMounted) {
    			submitData(postURL, body);
    			$$invalidate(0, showForm = false);
    		}
    	};

    	const handleRowClick = e => {
    		if (e.detail.target.name === "editOrderBtn") {
    			$$invalidate(1, orderName = e.detail.row.name);
    			$$invalidate(2, price = e.detail.row.price);

    			$$invalidate(3, selectedClient = {
    				value: e.detail.row.clientid,
    				label: e.detail.row.clientname
    			});

    			$$invalidate(4, selectedVendor = {
    				value: e.detail.row.vendorid,
    				label: e.detail.row.vendorname
    			});

    			$$invalidate(5, rush = e.detail.row.status == "Rush" ? true : false);
    			$$invalidate(8, formTitle = "Edit Order");
    			$$invalidate(0, showForm = true);
    			postURL = "http://localhost/doc-api/order/update";
    		}

    		if (e.detail.target.name === "statusChangeBtn") fetchData();
    	};

    	const handleNewOrder = () => {
    		postURL = "http://localhost/doc-api/order/create";
    		clearFormInputs();
    		$$invalidate(0, showForm = true);
    	};

    	onMount(() => {
    		isMounted = true;
    		fetchData();
    		clearFormInputs();
    	});

    	onDestroy(() => {
    		isMounted = false;
    	});

    	const writable_props = [];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console_1$3.warn(`<Orders> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("Orders", $$slots, []);

    	function form_orderName_binding(value) {
    		orderName = value;
    		$$invalidate(1, orderName);
    	}

    	function form_suggestedPrice_binding(value) {
    		price = value;
    		$$invalidate(2, price);
    	}

    	function form_selectedClient_binding(value) {
    		selectedClient = value;
    		$$invalidate(3, selectedClient);
    	}

    	function form_selectedVendor_binding(value) {
    		selectedVendor = value;
    		$$invalidate(4, selectedVendor);
    	}

    	function form_rush_binding(value) {
    		rush = value;
    		$$invalidate(5, rush);
    	}

    	function form_isFormInvalid_binding(value) {
    		isFormInvalid = value;
    		$$invalidate(9, isFormInvalid);
    	}

    	function form_showForm_binding(value) {
    		showForm = value;
    		$$invalidate(0, showForm);
    	}

    	$$self.$capture_state = () => ({
    		onMount,
    		onDestroy,
    		Tailwindcss,
    		Datatable: DataTable,
    		Spinner,
    		Form: OrderForm,
    		slide,
    		getData,
    		submitData,
    		columns: columns$2,
    		showForm,
    		orderName,
    		price,
    		selectedClient,
    		selectedVendor,
    		rush,
    		fetchOrders,
    		ordersData,
    		isMounted,
    		formTitle,
    		postURL,
    		isFormInvalid,
    		body,
    		clearFormInputs,
    		prepareBody,
    		fetchData,
    		handleKeydown,
    		submit,
    		handleRowClick,
    		handleNewOrder
    	});

    	$$self.$inject_state = $$props => {
    		if ("showForm" in $$props) $$invalidate(0, showForm = $$props.showForm);
    		if ("orderName" in $$props) $$invalidate(1, orderName = $$props.orderName);
    		if ("price" in $$props) $$invalidate(2, price = $$props.price);
    		if ("selectedClient" in $$props) $$invalidate(3, selectedClient = $$props.selectedClient);
    		if ("selectedVendor" in $$props) $$invalidate(4, selectedVendor = $$props.selectedVendor);
    		if ("rush" in $$props) $$invalidate(5, rush = $$props.rush);
    		if ("fetchOrders" in $$props) $$invalidate(6, fetchOrders = $$props.fetchOrders);
    		if ("ordersData" in $$props) $$invalidate(7, ordersData = $$props.ordersData);
    		if ("isMounted" in $$props) isMounted = $$props.isMounted;
    		if ("formTitle" in $$props) $$invalidate(8, formTitle = $$props.formTitle);
    		if ("postURL" in $$props) postURL = $$props.postURL;
    		if ("isFormInvalid" in $$props) $$invalidate(9, isFormInvalid = $$props.isFormInvalid);
    		if ("body" in $$props) $$invalidate(16, body = $$props.body);
    		if ("submit" in $$props) $$invalidate(11, submit = $$props.submit);
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	$$self.$$.update = () => {
    		if ($$self.$$.dirty & /*body*/ 65536) {
    			 console.log(body);
    		}
    	};

    	return [
    		showForm,
    		orderName,
    		price,
    		selectedClient,
    		selectedVendor,
    		rush,
    		fetchOrders,
    		ordersData,
    		formTitle,
    		isFormInvalid,
    		handleKeydown,
    		submit,
    		handleRowClick,
    		handleNewOrder,
    		isMounted,
    		postURL,
    		body,
    		clearFormInputs,
    		prepareBody,
    		fetchData,
    		form_orderName_binding,
    		form_suggestedPrice_binding,
    		form_selectedClient_binding,
    		form_selectedVendor_binding,
    		form_rush_binding,
    		form_isFormInvalid_binding,
    		form_showForm_binding
    	];
    }

    class Orders extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance$m, create_fragment$m, safe_not_equal, {});

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "Orders",
    			options,
    			id: create_fragment$m.name
    		});
    	}
    }

    var columns$3 = [
        {
            label: "Name", // Column name
            field: "name", // Field name from row
            numeric: false, // Affects sorting
            html: false // Escapes output if false.
        },
        {
            label: "Price",
            field: function (data) {
                return "$" + data.price;
            },
            numeric: false,
            html: true
        },
        {
            label: "Client",
            field: "clientname",
            numeric: false,
            html: false
        },
        {
            label: "Vendor",
            field: "vendorname",
            numeric: false,
            html: false
        },
        {
            label: "Time",
            field: "date",
            numeric: false,
            html: false
        }
    ];

    /* src\routes\AllOrders.svelte generated by Svelte v3.23.0 */
    const file$j = "src\\routes\\AllOrders.svelte";

    // (1:0) <script>    import { onMount, onDestroy }
    function create_catch_block$5(ctx) {
    	const block = {
    		c: noop,
    		l: noop,
    		m: noop,
    		i: noop,
    		o: noop,
    		d: noop
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_catch_block$5.name,
    		type: "catch",
    		source: "(1:0) <script>    import { onMount, onDestroy }",
    		ctx
    	});

    	return block;
    }

    // (1:0) <script>    import { onMount, onDestroy }
    function create_then_block$5(ctx) {
    	const block = {
    		c: noop,
    		l: noop,
    		m: noop,
    		i: noop,
    		o: noop,
    		d: noop
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_then_block$5.name,
    		type: "then",
    		source: "(1:0) <script>    import { onMount, onDestroy }",
    		ctx
    	});

    	return block;
    }

    // (35:20)     <div class="flex flex-wrap absolute top-2 right-0">      <div class="px-4 py-10 m-2">        <Circle2 />      </div>    </div>  {/await}
    function create_pending_block$5(ctx) {
    	let div1;
    	let div0;
    	let current;
    	const circle2 = new Circle2({ $$inline: true });

    	const block = {
    		c: function create() {
    			div1 = element("div");
    			div0 = element("div");
    			create_component(circle2.$$.fragment);
    			this.h();
    		},
    		l: function claim(nodes) {
    			div1 = claim_element(nodes, "DIV", { class: true });
    			var div1_nodes = children(div1);
    			div0 = claim_element(div1_nodes, "DIV", { class: true });
    			var div0_nodes = children(div0);
    			claim_component(circle2.$$.fragment, div0_nodes);
    			div0_nodes.forEach(detach_dev);
    			div1_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			attr_dev(div0, "class", "px-4 py-10 m-2");
    			add_location(div0, file$j, 36, 4, 980);
    			attr_dev(div1, "class", "flex flex-wrap absolute top-2 right-0");
    			add_location(div1, file$j, 35, 2, 923);
    		},
    		m: function mount(target, anchor) {
    			insert_dev(target, div1, anchor);
    			append_dev(div1, div0);
    			mount_component(circle2, div0, null);
    			current = true;
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(circle2.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(circle2.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			if (detaching) detach_dev(div1);
    			destroy_component(circle2);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_pending_block$5.name,
    		type: "pending",
    		source: "(35:20)     <div class=\\\"flex flex-wrap absolute top-2 right-0\\\">      <div class=\\\"px-4 py-10 m-2\\\">        <Circle2 />      </div>    </div>  {/await}",
    		ctx
    	});

    	return block;
    }

    function create_fragment$n(ctx) {
    	let promise;
    	let t;
    	let div;
    	let current;

    	let info = {
    		ctx,
    		current: null,
    		token: null,
    		pending: create_pending_block$5,
    		then: create_then_block$5,
    		catch: create_catch_block$5,
    		blocks: [,,,]
    	};

    	handle_promise(promise = /*fetchOrders*/ ctx[0], info);

    	const datatable = new DataTable({
    			props: {
    				rows: /*ordersData*/ ctx[1],
    				title: "All Orders",
    				columns: columns$3,
    				process: "local",
    				perPage: /*perPage*/ ctx[2]
    			},
    			$$inline: true
    		});

    	const block = {
    		c: function create() {
    			info.block.c();
    			t = space();
    			div = element("div");
    			create_component(datatable.$$.fragment);
    			this.h();
    		},
    		l: function claim(nodes) {
    			info.block.l(nodes);
    			t = claim_space(nodes);
    			div = claim_element(nodes, "DIV", {});
    			var div_nodes = children(div);
    			claim_component(datatable.$$.fragment, div_nodes);
    			div_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			add_location(div, file$j, 41, 0, 1061);
    		},
    		m: function mount(target, anchor) {
    			info.block.m(target, info.anchor = anchor);
    			info.mount = () => t.parentNode;
    			info.anchor = t;
    			insert_dev(target, t, anchor);
    			insert_dev(target, div, anchor);
    			mount_component(datatable, div, null);
    			current = true;
    		},
    		p: function update(new_ctx, [dirty]) {
    			ctx = new_ctx;
    			info.ctx = ctx;
    			dirty & /*fetchOrders*/ 1 && promise !== (promise = /*fetchOrders*/ ctx[0]) && handle_promise(promise, info);
    			const datatable_changes = {};
    			if (dirty & /*ordersData*/ 2) datatable_changes.rows = /*ordersData*/ ctx[1];
    			datatable.$set(datatable_changes);
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(info.block);
    			transition_in(datatable.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			for (let i = 0; i < 3; i += 1) {
    				const block = info.blocks[i];
    				transition_out(block);
    			}

    			transition_out(datatable.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			info.block.d(detaching);
    			info.token = null;
    			info = null;
    			if (detaching) detach_dev(t);
    			if (detaching) detach_dev(div);
    			destroy_component(datatable);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$n.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$n($$self, $$props, $$invalidate) {
    	let fetchOrders;
    	let ordersData;
    	let isMounted;
    	const perPage = [50, 1000, 3000, 5000, 7000];

    	const fetchData = () => {
    		if (isMounted) {
    			$$invalidate(0, fetchOrders = getData("http://localhost/doc-api/order/read/all"));

    			(async function () {
    				$$invalidate(1, ordersData = await fetchOrders);
    			})();
    		}
    	};

    	onMount(() => {
    		isMounted = true;
    		fetchData();
    	});

    	onDestroy(() => {
    		isMounted = false;
    	});

    	const writable_props = [];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console.warn(`<AllOrders> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("AllOrders", $$slots, []);

    	$$self.$capture_state = () => ({
    		onMount,
    		onDestroy,
    		Tailwindcss,
    		Datatable: DataTable,
    		Circle2,
    		getData,
    		submitData,
    		columns: columns$3,
    		fetchOrders,
    		ordersData,
    		isMounted,
    		perPage,
    		fetchData
    	});

    	$$self.$inject_state = $$props => {
    		if ("fetchOrders" in $$props) $$invalidate(0, fetchOrders = $$props.fetchOrders);
    		if ("ordersData" in $$props) $$invalidate(1, ordersData = $$props.ordersData);
    		if ("isMounted" in $$props) isMounted = $$props.isMounted;
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	return [fetchOrders, ordersData, perPage];
    }

    class AllOrders extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance$n, create_fragment$n, safe_not_equal, {});

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "AllOrders",
    			options,
    			id: create_fragment$n.name
    		});
    	}
    }

    /* src\routes\Leads.svelte generated by Svelte v3.23.0 */

    function create_fragment$o(ctx) {
    	const block = {
    		c: noop,
    		l: noop,
    		m: noop,
    		p: noop,
    		i: noop,
    		o: noop,
    		d: noop
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$o.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$o($$self, $$props) {
    	const writable_props = [];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console.warn(`<Leads> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("Leads", $$slots, []);
    	return [];
    }

    class Leads extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance$o, create_fragment$o, safe_not_equal, {});

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "Leads",
    			options,
    			id: create_fragment$o.name
    		});
    	}
    }

    /* src\App.svelte generated by Svelte v3.23.0 */
    const file$k = "src\\App.svelte";

    // (16:0) <Router {url}>
    function create_default_slot$9(ctx) {
    	let t0;
    	let div;
    	let t1;
    	let t2;
    	let t3;
    	let t4;
    	let t5;
    	let current;
    	const navbar = new NavBar({ $$inline: true });

    	const route0 = new Route({
    			props: { path: "clients", component: Clients },
    			$$inline: true
    		});

    	const route1 = new Route({
    			props: {
    				path: "collections/*",
    				component: Collections
    			},
    			$$inline: true
    		});

    	const route2 = new Route({
    			props: { path: "orders", component: Orders },
    			$$inline: true
    		});

    	const route3 = new Route({
    			props: { path: "/", component: Home },
    			$$inline: true
    		});

    	const route4 = new Route({
    			props: {
    				path: "/all-orders",
    				component: AllOrders
    			},
    			$$inline: true
    		});

    	const route5 = new Route({
    			props: { path: "leads", component: Leads },
    			$$inline: true
    		});

    	const block = {
    		c: function create() {
    			create_component(navbar.$$.fragment);
    			t0 = space();
    			div = element("div");
    			create_component(route0.$$.fragment);
    			t1 = space();
    			create_component(route1.$$.fragment);
    			t2 = space();
    			create_component(route2.$$.fragment);
    			t3 = space();
    			create_component(route3.$$.fragment);
    			t4 = space();
    			create_component(route4.$$.fragment);
    			t5 = space();
    			create_component(route5.$$.fragment);
    			this.h();
    		},
    		l: function claim(nodes) {
    			claim_component(navbar.$$.fragment, nodes);
    			t0 = claim_space(nodes);
    			div = claim_element(nodes, "DIV", {});
    			var div_nodes = children(div);
    			claim_component(route0.$$.fragment, div_nodes);
    			t1 = claim_space(div_nodes);
    			claim_component(route1.$$.fragment, div_nodes);
    			t2 = claim_space(div_nodes);
    			claim_component(route2.$$.fragment, div_nodes);
    			t3 = claim_space(div_nodes);
    			claim_component(route3.$$.fragment, div_nodes);
    			t4 = claim_space(div_nodes);
    			claim_component(route4.$$.fragment, div_nodes);
    			t5 = claim_space(div_nodes);
    			claim_component(route5.$$.fragment, div_nodes);
    			div_nodes.forEach(detach_dev);
    			this.h();
    		},
    		h: function hydrate() {
    			add_location(div, file$k, 18, 2, 619);
    		},
    		m: function mount(target, anchor) {
    			mount_component(navbar, target, anchor);
    			insert_dev(target, t0, anchor);
    			insert_dev(target, div, anchor);
    			mount_component(route0, div, null);
    			append_dev(div, t1);
    			mount_component(route1, div, null);
    			append_dev(div, t2);
    			mount_component(route2, div, null);
    			append_dev(div, t3);
    			mount_component(route3, div, null);
    			append_dev(div, t4);
    			mount_component(route4, div, null);
    			append_dev(div, t5);
    			mount_component(route5, div, null);
    			current = true;
    		},
    		p: noop,
    		i: function intro(local) {
    			if (current) return;
    			transition_in(navbar.$$.fragment, local);
    			transition_in(route0.$$.fragment, local);
    			transition_in(route1.$$.fragment, local);
    			transition_in(route2.$$.fragment, local);
    			transition_in(route3.$$.fragment, local);
    			transition_in(route4.$$.fragment, local);
    			transition_in(route5.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(navbar.$$.fragment, local);
    			transition_out(route0.$$.fragment, local);
    			transition_out(route1.$$.fragment, local);
    			transition_out(route2.$$.fragment, local);
    			transition_out(route3.$$.fragment, local);
    			transition_out(route4.$$.fragment, local);
    			transition_out(route5.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			destroy_component(navbar, detaching);
    			if (detaching) detach_dev(t0);
    			if (detaching) detach_dev(div);
    			destroy_component(route0);
    			destroy_component(route1);
    			destroy_component(route2);
    			destroy_component(route3);
    			destroy_component(route4);
    			destroy_component(route5);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_default_slot$9.name,
    		type: "slot",
    		source: "(16:0) <Router {url}>",
    		ctx
    	});

    	return block;
    }

    function create_fragment$p(ctx) {
    	let current;

    	const router = new Router({
    			props: {
    				url: /*url*/ ctx[0],
    				$$slots: { default: [create_default_slot$9] },
    				$$scope: { ctx }
    			},
    			$$inline: true
    		});

    	const block = {
    		c: function create() {
    			create_component(router.$$.fragment);
    		},
    		l: function claim(nodes) {
    			claim_component(router.$$.fragment, nodes);
    		},
    		m: function mount(target, anchor) {
    			mount_component(router, target, anchor);
    			current = true;
    		},
    		p: function update(ctx, [dirty]) {
    			const router_changes = {};
    			if (dirty & /*url*/ 1) router_changes.url = /*url*/ ctx[0];

    			if (dirty & /*$$scope*/ 2) {
    				router_changes.$$scope = { dirty, ctx };
    			}

    			router.$set(router_changes);
    		},
    		i: function intro(local) {
    			if (current) return;
    			transition_in(router.$$.fragment, local);
    			current = true;
    		},
    		o: function outro(local) {
    			transition_out(router.$$.fragment, local);
    			current = false;
    		},
    		d: function destroy(detaching) {
    			destroy_component(router, detaching);
    		}
    	};

    	dispatch_dev("SvelteRegisterBlock", {
    		block,
    		id: create_fragment$p.name,
    		type: "component",
    		source: "",
    		ctx
    	});

    	return block;
    }

    function instance$p($$self, $$props, $$invalidate) {
    	let { url = "" } = $$props;
    	const writable_props = ["url"];

    	Object.keys($$props).forEach(key => {
    		if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$") console.warn(`<App> was created with unknown prop '${key}'`);
    	});

    	let { $$slots = {}, $$scope } = $$props;
    	validate_slots("App", $$slots, []);

    	$$self.$set = $$props => {
    		if ("url" in $$props) $$invalidate(0, url = $$props.url);
    	};

    	$$self.$capture_state = () => ({
    		Router,
    		Route,
    		Tailwindcss,
    		NavBar,
    		Home,
    		Clients,
    		Collections,
    		Orders,
    		AllOrders,
    		Leads,
    		url
    	});

    	$$self.$inject_state = $$props => {
    		if ("url" in $$props) $$invalidate(0, url = $$props.url);
    	};

    	if ($$props && "$$inject" in $$props) {
    		$$self.$inject_state($$props.$$inject);
    	}

    	return [url];
    }

    class App extends SvelteComponentDev {
    	constructor(options) {
    		super(options);
    		init(this, options, instance$p, create_fragment$p, safe_not_equal, { url: 0 });

    		dispatch_dev("SvelteRegisterComponent", {
    			component: this,
    			tagName: "App",
    			options,
    			id: create_fragment$p.name
    		});
    	}

    	get url() {
    		throw new Error("<App>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}

    	set url(value) {
    		throw new Error("<App>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
    	}
    }

    new App({
      target: document.getElementById("app"),
      hydrate: true
    });

}());
//# sourceMappingURL=bundle.js.map
