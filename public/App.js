'use strict';

function noop() { }
function is_promise(value) {
    return value && typeof value === 'object' && typeof value.then === 'function';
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
function custom_event(type, detail) {
    const e = document.createEvent('CustomEvent');
    e.initCustomEvent(type, false, false, detail);
    return e;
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

// source: https://html.spec.whatwg.org/multipage/indices.html
const boolean_attributes = new Set([
    'allowfullscreen',
    'allowpaymentrequest',
    'async',
    'autofocus',
    'autoplay',
    'checked',
    'controls',
    'default',
    'defer',
    'disabled',
    'formnovalidate',
    'hidden',
    'ismap',
    'loop',
    'multiple',
    'muted',
    'nomodule',
    'novalidate',
    'open',
    'playsinline',
    'readonly',
    'required',
    'reversed',
    'selected'
]);

const invalid_attribute_name_character = /[\s'">/=\u{FDD0}-\u{FDEF}\u{FFFE}\u{FFFF}\u{1FFFE}\u{1FFFF}\u{2FFFE}\u{2FFFF}\u{3FFFE}\u{3FFFF}\u{4FFFE}\u{4FFFF}\u{5FFFE}\u{5FFFF}\u{6FFFE}\u{6FFFF}\u{7FFFE}\u{7FFFF}\u{8FFFE}\u{8FFFF}\u{9FFFE}\u{9FFFF}\u{AFFFE}\u{AFFFF}\u{BFFFE}\u{BFFFF}\u{CFFFE}\u{CFFFF}\u{DFFFE}\u{DFFFF}\u{EFFFE}\u{EFFFF}\u{FFFFE}\u{FFFFF}\u{10FFFE}\u{10FFFF}]/u;
// https://html.spec.whatwg.org/multipage/syntax.html#attributes-2
// https://infra.spec.whatwg.org/#noncharacter
function spread(args, classes_to_add) {
    const attributes = Object.assign({}, ...args);
    if (classes_to_add) {
        if (attributes.class == null) {
            attributes.class = classes_to_add;
        }
        else {
            attributes.class += ' ' + classes_to_add;
        }
    }
    let str = '';
    Object.keys(attributes).forEach(name => {
        if (invalid_attribute_name_character.test(name))
            return;
        const value = attributes[name];
        if (value === true)
            str += " " + name;
        else if (boolean_attributes.has(name.toLowerCase())) {
            if (value)
                str += " " + name;
        }
        else if (value != null) {
            str += ` ${name}="${String(value).replace(/"/g, '&#34;').replace(/'/g, '&#39;')}"`;
        }
    });
    return str;
}
const escaped = {
    '"': '&quot;',
    "'": '&#39;',
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;'
};
function escape(html) {
    return String(html).replace(/["'&<>]/g, match => escaped[match]);
}
function each(items, fn) {
    let str = '';
    for (let i = 0; i < items.length; i += 1) {
        str += fn(items[i], i);
    }
    return str;
}
const missing_component = {
    $$render: () => ''
};
function validate_component(component, name) {
    if (!component || !component.$$render) {
        if (name === 'svelte:component')
            name += ' this={...}';
        throw new Error(`<${name}> is not a valid SSR component. You may need to review your build config to ensure that dependencies are compiled, rather than imported as pre-compiled modules`);
    }
    return component;
}
let on_destroy;
function create_ssr_component(fn) {
    function $$render(result, props, bindings, slots) {
        const parent_component = current_component;
        const $$ = {
            on_destroy,
            context: new Map(parent_component ? parent_component.$$.context : []),
            // these will be immediately discarded
            on_mount: [],
            before_update: [],
            after_update: [],
            callbacks: blank_object()
        };
        set_current_component({ $$ });
        const html = fn(result, props, bindings, slots);
        set_current_component(parent_component);
        return html;
    }
    return {
        render: (props = {}, options = {}) => {
            on_destroy = [];
            const result = { title: '', head: '', css: new Set() };
            const html = $$render(result, props, {}, options);
            run_all(on_destroy);
            return {
                html,
                css: {
                    code: Array.from(result.css).map(css => css.code).join('\n'),
                    map: null // TODO
                },
                head: result.title + result.head
            };
        },
        $$render
    };
}
function add_attribute(name, value, boolean) {
    if (value == null || (boolean && !value))
        return '';
    return ` ${name}${value === true ? '' : `=${typeof value === 'string' ? JSON.stringify(escape(value)) : `"${value}"`}`}`;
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

/* node_modules\svelte-routing\src\Router.svelte generated by Svelte v3.23.0 */

const Router = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	let $base;
	let $location;
	let $routes;
	let { basepath = "/" } = $$props;
	let { url = null } = $$props;
	const locationContext = getContext(LOCATION);
	const routerContext = getContext(ROUTER);
	const routes = writable([]);
	$routes = get_store_value(routes);
	const activeRoute = writable(null);
	let hasActiveRoute = false; // Used in SSR to synchronously set that a Route is active.

	// If locationContext is not set, this is the topmost Router in the tree.
	// If the `url` prop is given we force the location to it.
	const location = locationContext || writable(url ? { pathname: url } : globalHistory.location);

	$location = get_store_value(location);

	// If routerContext is set, the routerBase of the parent Router
	// will be the base for this Router's descendants.
	// If routerContext is not set, the path and resolved uri will both
	// have the value of the basepath prop.
	const base = routerContext
	? routerContext.routerBase
	: writable({ path: basepath, uri: basepath });

	$base = get_store_value(base);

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

	if ($$props.basepath === void 0 && $$bindings.basepath && basepath !== void 0) $$bindings.basepath(basepath);
	if ($$props.url === void 0 && $$bindings.url && url !== void 0) $$bindings.url(url);
	$base = get_store_value(base);
	$location = get_store_value(location);
	$routes = get_store_value(routes);

	 {
		{
			const { path: basepath } = $base;

			routes.update(rs => {
				rs.forEach(r => r.path = combinePaths(basepath, r._path));
				return rs;
			});
		}
	}

	 {
		{
			const bestMatch = pick($routes, $location.pathname);
			activeRoute.set(bestMatch);
		}
	}

	return `${$$slots.default ? $$slots.default({}) : ``}`;
});

/* node_modules\svelte-routing\src\Route.svelte generated by Svelte v3.23.0 */

const Route = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	let $activeRoute;
	let $location;
	let { path = "" } = $$props;
	let { component = null } = $$props;
	const { registerRoute, unregisterRoute, activeRoute } = getContext(ROUTER);
	$activeRoute = get_store_value(activeRoute);
	const location = getContext(LOCATION);
	$location = get_store_value(location);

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

	if ($$props.path === void 0 && $$bindings.path && path !== void 0) $$bindings.path(path);
	if ($$props.component === void 0 && $$bindings.component && component !== void 0) $$bindings.component(component);
	$activeRoute = get_store_value(activeRoute);
	$location = get_store_value(location);

	 {
		if ($activeRoute && $activeRoute.route === route) {
			routeParams = $activeRoute.params;
		}
	}

	 {
		{
			const { path, component, ...rest } = $$props;
			routeProps = rest;
		}
	}

	return `${$activeRoute !== null && $activeRoute.route === route
	? `${component !== null
		? `${validate_component(component || missing_component, "svelte:component").$$render($$result, Object.assign({ location: $location }, routeParams, routeProps), {}, {})}`
		: `${$$slots.default
			? $$slots.default({ params: routeParams, location: $location })
			: ``}`}`
	: ``}`;
});

/* node_modules\svelte-routing\src\Link.svelte generated by Svelte v3.23.0 */

const Link = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	let $base;
	let $location;
	let { to = "#" } = $$props;
	let { replace = false } = $$props;
	let { state = {} } = $$props;
	let { getProps = () => ({}) } = $$props;
	const { base } = getContext(ROUTER);
	$base = get_store_value(base);
	const location = getContext(LOCATION);
	$location = get_store_value(location);
	const dispatch = createEventDispatcher();
	let href, isPartiallyCurrent, isCurrent, props;

	if ($$props.to === void 0 && $$bindings.to && to !== void 0) $$bindings.to(to);
	if ($$props.replace === void 0 && $$bindings.replace && replace !== void 0) $$bindings.replace(replace);
	if ($$props.state === void 0 && $$bindings.state && state !== void 0) $$bindings.state(state);
	if ($$props.getProps === void 0 && $$bindings.getProps && getProps !== void 0) $$bindings.getProps(getProps);
	$base = get_store_value(base);
	$location = get_store_value(location);
	href = to === "/" ? $base.uri : resolve(to, $base.uri);
	isPartiallyCurrent = startsWith($location.pathname, href);
	isCurrent = href === $location.pathname;
	let ariaCurrent = isCurrent ? "page" : undefined;

	props = getProps({
		location: $location,
		href,
		isPartiallyCurrent,
		isCurrent
	});

	return `<a${spread([{ href: escape(href) }, { "aria-current": escape(ariaCurrent) }, props])}>${$$slots.default ? $$slots.default({}) : ``}</a>`;
});

/* src\components\Tailwindcss.svelte generated by Svelte v3.23.0 */

const css = {
	code: "@tailwind base;@tailwind components;@tailwind utilities;",
	map: "{\"version\":3,\"file\":\"Tailwindcss.svelte\",\"sources\":[\"Tailwindcss.svelte\"],\"sourcesContent\":[\"<style global>\\r\\n  @tailwind base;\\r\\n  @tailwind components;\\r\\n  @tailwind utilities;\\r\\n</style>\\r\\n\"],\"names\":[],\"mappings\":\"AACE,UAAU,IAAI,CAAC,AACf,UAAU,UAAU,CAAC,AACrB,UAAU,SAAS,CAAC\"}"
};

const Tailwindcss = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	$$result.css.add(css);
	return ``;
});

/* src\components\navigation\NavLink.svelte generated by Svelte v3.23.0 */

function getProps({ location, href, isPartiallyCurrent, isCurrent }) {
	const isActive = href === "/"
	? isCurrent
	: isPartiallyCurrent || isCurrent;

	// The object returned here is spread on the anchor element's attributes
	if (isActive) {
		return {
			class: "ml-4 px-3 py-3 rounded-md text-base font-medium leading-5 text-gray-900 bg-gray-300 focus:outline-orange focus:text-white focus:bg-gray-400 transition duration-150 ease-in-out"
		};
	}

	return {
		class: "ml-4 px-3 py-3 rounded-md text-base font-medium leading-5 text-gray-900 hover:bg-gray-200 focus:outline-none focus:text-white focus:bg-gray-400 transition duration-150 ease-in-out"
	};
}

const NavLink = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	let { to = "" } = $$props;
	if ($$props.to === void 0 && $$bindings.to && to !== void 0) $$bindings.to(to);

	return `${validate_component(Link, "Link").$$render($$result, { to, getProps }, {}, {
		default: () => `${$$slots.default ? $$slots.default({}) : ``}`
	})}`;
});

/* node_modules\svelte-click-outside\src\index.svelte generated by Svelte v3.23.0 */

const Src = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	let { exclude = [] } = $$props;
	let child;
	const dispatch = createEventDispatcher();

	if ($$props.exclude === void 0 && $$bindings.exclude && exclude !== void 0) $$bindings.exclude(exclude);

	return `
<div${add_attribute("this", child, 1)}>${$$slots.default ? $$slots.default({}) : ``}</div>`;
});

/* src\components\navigation\NavBar.svelte generated by Svelte v3.23.0 */

const css$1 = {
	code: ".dropdown.svelte-16nbp9j:hover .dropdown-menu.svelte-16nbp9j{display:block;z-index:100}",
	map: "{\"version\":3,\"file\":\"NavBar.svelte\",\"sources\":[\"NavBar.svelte\"],\"sourcesContent\":[\"<script>\\r\\n  import NavLink from \\\"./NavLink.svelte\\\";\\r\\n  import { slide } from \\\"svelte/transition\\\";\\r\\n  import ClickOutside from \\\"svelte-click-outside\\\";\\r\\n  // 0 means false\\r\\n  let isprofileDropdown = 0;\\r\\n  let ismobileMenuOpen = 0;\\r\\n\\r\\n  let toggleDisplay = { 0: \\\"hidden\\\", 1: \\\"block\\\" };\\r\\n</script>\\r\\n\\r\\n<nav class=\\\"bg-gray-100 shadow\\\">\\r\\n  <div class=\\\"max-w-7xl mx-auto px-2 sm:px-6 lg:px-8\\\">\\r\\n    <div class=\\\"relative flex items-center justify-between h-16\\\">\\r\\n      <div class=\\\"absolute inset-y-0 left-0 flex items-center sm:hidden\\\">\\r\\n        <!-- Mobile menu button-->\\r\\n        <button\\r\\n          class=\\\"inline-flex items-center justify-center p-2 rounded-md\\r\\n          text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none\\r\\n          focus:bg-gray-700 focus:text-white transition duration-150 ease-in-out\\\"\\r\\n          aria-label=\\\"Main menu\\\"\\r\\n          aria-expanded=\\\"false\\\"\\r\\n          on:click=\\\"{() => (ismobileMenuOpen = ismobileMenuOpen ? 0 : 1)}\\\">\\r\\n          <!-- Icon when menu is closed. -->\\r\\n          <svg\\r\\n            class=\\\"{toggleDisplay[+!ismobileMenuOpen]} h-6 w-6\\\"\\r\\n            stroke=\\\"currentColor\\\"\\r\\n            fill=\\\"none\\\"\\r\\n            viewBox=\\\"0 0 24 24\\\">\\r\\n            <path\\r\\n              stroke-linecap=\\\"round\\\"\\r\\n              stroke-linejoin=\\\"round\\\"\\r\\n              stroke-width=\\\"2\\\"\\r\\n              d=\\\"M4 6h16M4 12h16M4 18h16\\\"></path>\\r\\n          </svg>\\r\\n          <!-- Icon when menu is open. -->\\r\\n          <svg\\r\\n            class=\\\"{toggleDisplay[ismobileMenuOpen]} h-6 w-6\\\"\\r\\n            stroke=\\\"currentColor\\\"\\r\\n            fill=\\\"none\\\"\\r\\n            viewBox=\\\"0 0 24 24\\\">\\r\\n            <path\\r\\n              stroke-linecap=\\\"round\\\"\\r\\n              stroke-linejoin=\\\"round\\\"\\r\\n              stroke-width=\\\"2\\\"\\r\\n              d=\\\"M6 18L18 6M6 6l12 12\\\"></path>\\r\\n          </svg>\\r\\n        </button>\\r\\n      </div>\\r\\n      <div\\r\\n        class=\\\"flex-1 flex items-center justify-center sm:items-stretch\\r\\n        sm:justify-start\\\">\\r\\n        <div class=\\\"flex-shrink-0\\\">\\r\\n          <img\\r\\n            class=\\\"block lg:hidden h-12 w-auto\\\"\\r\\n            src=\\\"img/doc-logo-light.png\\\"\\r\\n            alt=\\\"Workflow logo\\\" />\\r\\n          <img\\r\\n            class=\\\"hidden lg:block h-12 w-auto\\\"\\r\\n            src=\\\"img/doc-logo-light.png\\\"\\r\\n            alt=\\\"Workflow logo\\\" />\\r\\n        </div>\\r\\n        <div class=\\\"hidden sm:block sm:ml-6\\\">\\r\\n          <div class=\\\"flex\\\">\\r\\n            <NavLink to=\\\"orders\\\">Orders</NavLink>\\r\\n\\r\\n            <NavLink to=\\\"clients\\\">Clients</NavLink>\\r\\n\\r\\n            <NavLink to=\\\"orders\\\">Leads</NavLink>\\r\\n\\r\\n            <NavLink to=\\\"clients\\\">Revenue + Stats</NavLink>\\r\\n\\r\\n            <div\\r\\n              class=\\\"dropdown inline-block relative py-3\\\"\\r\\n              style=\\\"margin-top: -2px\\\">\\r\\n              <span\\r\\n                class=\\\"ml-4 px-3 py-3 rounded-md text-base font-medium leading-5\\r\\n                text-gray-900 hover:bg-gray-200 focus:outline-none\\r\\n                focus:text-white focus:bg-gray-400 transition duration-150\\r\\n                ease-in-out\\\">\\r\\n                Collection\\r\\n              </span>\\r\\n              <ul\\r\\n                class=\\\"dropdown-menu px-3 pt-4 absolute hidden text-gray-900\\r\\n                rounded\\\">\\r\\n                <li class=\\\"py-2 pr-3 bg-gray-100\\\">\\r\\n                  <NavLink to=\\\"collections/bww\\\">Buffalo</NavLink>\\r\\n                </li>\\r\\n                <li class=\\\"py-2 bg-gray-100\\\">\\r\\n                  <NavLink to=\\\"collections/itec\\\">iTec</NavLink>\\r\\n                </li>\\r\\n                <li class=\\\"py-2 bg-gray-100\\\">\\r\\n                  <NavLink to=\\\"collections/thread\\\">Thread</NavLink>\\r\\n                </li>\\r\\n              </ul>\\r\\n            </div>\\r\\n          </div>\\r\\n        </div>\\r\\n      </div>\\r\\n      <div\\r\\n        class=\\\"absolute inset-y-0 right-0 flex items-center pr-2 sm:static\\r\\n        sm:inset-auto sm:ml-6 sm:pr-0\\\">\\r\\n\\r\\n        <ClickOutside on:clickoutside=\\\"{() => (isprofileDropdown = 0)}\\\">\\r\\n          <!-- Profile dropdown -->\\r\\n          <div class=\\\"ml-3 relative\\\">\\r\\n            <div>\\r\\n              <button\\r\\n                class=\\\"flex text-sm border-2 border-black rounded-full\\r\\n                focus:outline-none focus:border-red-500 transition duration-150\\r\\n                ease-in-out\\\"\\r\\n                id=\\\"user-menu\\\"\\r\\n                aria-label=\\\"User menu\\\"\\r\\n                aria-haspopup=\\\"true\\\"\\r\\n                on:click=\\\"{() => (isprofileDropdown = isprofileDropdown ? 0 : 1)}\\\">\\r\\n                <img\\r\\n                  class=\\\"h-8 w-8 rounded-full\\\"\\r\\n                  src=\\\"img/avatars/p5.png\\\"\\r\\n                  alt=\\\"\\\" />\\r\\n              </button>\\r\\n            </div>\\r\\n            <!--\\r\\n            Profile dropdown panel, show/hide based on dropdown state.\\r\\n\\r\\n            Entering: \\\"transition ease-out duration-100\\\"\\r\\n              From: \\\"transform opacity-0 scale-95\\\"\\r\\n              To: \\\"transform opacity-100 scale-100\\\"\\r\\n            Leaving: \\\"transition ease-in duration-75\\\"\\r\\n              From: \\\"transform opacity-100 scale-100\\\"\\r\\n              To: \\\"transform opacity-0 scale-95\\\"\\r\\n          -->\\r\\n            <div\\r\\n              class=\\\"origin-top-right absolute right-0 mt-2 w-48 rounded-md\\r\\n              shadow-lg {toggleDisplay[isprofileDropdown]}\\\">\\r\\n              <div\\r\\n                class=\\\"py-1 rounded-md bg-white shadow-xs\\\"\\r\\n                role=\\\"menu\\\"\\r\\n                aria-orientation=\\\"vertical\\\"\\r\\n                aria-labelledby=\\\"user-menu\\\">\\r\\n                <a\\r\\n                  href=\\\"#\\\"\\r\\n                  class=\\\"block px-4 py-2 text-sm leading-5 text-gray-700\\r\\n                  hover:bg-gray-100 focus:outline-none focus:bg-gray-100\\r\\n                  transition duration-150 ease-in-out\\\">\\r\\n                  Your Profile\\r\\n                </a>\\r\\n                <a\\r\\n                  href=\\\"#\\\"\\r\\n                  class=\\\"block px-4 py-2 text-sm leading-5 text-gray-700\\r\\n                  hover:bg-gray-100 focus:outline-none focus:bg-gray-100\\r\\n                  transition duration-150 ease-in-out\\\">\\r\\n                  Settings\\r\\n                </a>\\r\\n                <a\\r\\n                  href=\\\"#\\\"\\r\\n                  class=\\\"block px-4 py-2 text-sm leading-5 text-gray-700\\r\\n                  hover:bg-gray-100 focus:outline-none focus:bg-gray-100\\r\\n                  transition duration-150 ease-in-out\\\">\\r\\n                  Sign out\\r\\n                </a>\\r\\n              </div>\\r\\n            </div>\\r\\n\\r\\n          </div>\\r\\n        </ClickOutside>\\r\\n      </div>\\r\\n    </div>\\r\\n  </div>\\r\\n\\r\\n  {#if ismobileMenuOpen}\\r\\n    <div\\r\\n      class=\\\"px-2 pt-2 pb-3 sm:hidden\\\"\\r\\n      transition:slide=\\\"{{ duration: 100 }}\\\">\\r\\n      <p class=\\\"block px-3 py-2 rounded-md text-sm\\\">\\r\\n        <NavLink to=\\\"orders\\\">Orders</NavLink>\\r\\n      </p>\\r\\n      <p class=\\\"mt-3 block px-3 py-2 rounded-md text-sm\\\">\\r\\n        <NavLink to=\\\"/\\\">Clients</NavLink>\\r\\n      </p>\\r\\n      <p class=\\\"mt-3 block px-3 py-2 rounded-md text-sm\\\">\\r\\n        <NavLink to=\\\"/\\\">Leads</NavLink>\\r\\n      </p>\\r\\n      <p class=\\\"mt-3 block px-3 py-2 rounded-md text-sm\\\">\\r\\n        <NavLink to=\\\"orders\\\">Revenue + Stats</NavLink>\\r\\n      </p>\\r\\n    </div>\\r\\n  {/if}\\r\\n</nav>\\r\\n\\r\\n<style>\\r\\n  .dropdown:hover .dropdown-menu {\\r\\n    display: block;\\r\\n    z-index: 100;\\r\\n  }\\r\\n</style>\\r\\n\"],\"names\":[],\"mappings\":\"AA8LE,wBAAS,MAAM,CAAC,cAAc,eAAC,CAAC,AAC9B,OAAO,CAAE,KAAK,CACd,OAAO,CAAE,GAAG,AACd,CAAC\"}"
};

const NavBar = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	let isprofileDropdown = 0;
	let ismobileMenuOpen = 0;
	let toggleDisplay = { 0: "hidden", 1: "block" };
	$$result.css.add(css$1);

	return `<nav class="${"bg-gray-100 shadow"}"><div class="${"max-w-7xl mx-auto px-2 sm:px-6 lg:px-8"}"><div class="${"relative flex items-center justify-between h-16"}"><div class="${"absolute inset-y-0 left-0 flex items-center sm:hidden"}">
        <button class="${"inline-flex items-center justify-center p-2 rounded-md\r\n          text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none\r\n          focus:bg-gray-700 focus:text-white transition duration-150 ease-in-out"}" aria-label="${"Main menu"}" aria-expanded="${"false"}">
          <svg class="${escape(toggleDisplay[+!ismobileMenuOpen]) + " h-6 w-6"}" stroke="${"currentColor"}" fill="${"none"}" viewBox="${"0 0 24 24"}"><path stroke-linecap="${"round"}" stroke-linejoin="${"round"}" stroke-width="${"2"}" d="${"M4 6h16M4 12h16M4 18h16"}"></path></svg>
          
          <svg class="${escape(toggleDisplay[ismobileMenuOpen]) + " h-6 w-6"}" stroke="${"currentColor"}" fill="${"none"}" viewBox="${"0 0 24 24"}"><path stroke-linecap="${"round"}" stroke-linejoin="${"round"}" stroke-width="${"2"}" d="${"M6 18L18 6M6 6l12 12"}"></path></svg></button></div>
      <div class="${"flex-1 flex items-center justify-center sm:items-stretch\r\n        sm:justify-start"}"><div class="${"flex-shrink-0"}"><img class="${"block lg:hidden h-12 w-auto"}" src="${"img/doc-logo-light.png"}" alt="${"Workflow logo"}">
          <img class="${"hidden lg:block h-12 w-auto"}" src="${"img/doc-logo-light.png"}" alt="${"Workflow logo"}"></div>
        <div class="${"hidden sm:block sm:ml-6"}"><div class="${"flex"}">${validate_component(NavLink, "NavLink").$$render($$result, { to: "orders" }, {}, { default: () => `Orders` })}

            ${validate_component(NavLink, "NavLink").$$render($$result, { to: "clients" }, {}, { default: () => `Clients` })}

            ${validate_component(NavLink, "NavLink").$$render($$result, { to: "orders" }, {}, { default: () => `Leads` })}

            ${validate_component(NavLink, "NavLink").$$render($$result, { to: "clients" }, {}, { default: () => `Revenue + Stats` })}

            <div class="${"dropdown inline-block relative py-3 svelte-16nbp9j"}" style="${"margin-top: -2px"}"><span class="${"ml-4 px-3 py-3 rounded-md text-base font-medium leading-5\r\n                text-gray-900 hover:bg-gray-200 focus:outline-none\r\n                focus:text-white focus:bg-gray-400 transition duration-150\r\n                ease-in-out"}">Collection
              </span>
              <ul class="${"dropdown-menu px-3 pt-4 absolute hidden text-gray-900\r\n                rounded svelte-16nbp9j"}"><li class="${"py-2 pr-3 bg-gray-100"}">${validate_component(NavLink, "NavLink").$$render($$result, { to: "collections/bww" }, {}, { default: () => `Buffalo` })}</li>
                <li class="${"py-2 bg-gray-100"}">${validate_component(NavLink, "NavLink").$$render($$result, { to: "collections/itec" }, {}, { default: () => `iTec` })}</li>
                <li class="${"py-2 bg-gray-100"}">${validate_component(NavLink, "NavLink").$$render($$result, { to: "collections/thread" }, {}, { default: () => `Thread` })}</li></ul></div></div></div></div>
      <div class="${"absolute inset-y-0 right-0 flex items-center pr-2 sm:static\r\n        sm:inset-auto sm:ml-6 sm:pr-0"}">${validate_component(Src, "ClickOutside").$$render($$result, {}, {}, {
		default: () => `
          <div class="${"ml-3 relative"}"><div><button class="${"flex text-sm border-2 border-black rounded-full\r\n                focus:outline-none focus:border-red-500 transition duration-150\r\n                ease-in-out"}" id="${"user-menu"}" aria-label="${"User menu"}" aria-haspopup="${"true"}"><img class="${"h-8 w-8 rounded-full"}" src="${"img/avatars/p5.png"}" alt="${""}"></button></div>
            
            <div class="${"origin-top-right absolute right-0 mt-2 w-48 rounded-md\r\n              shadow-lg " + escape(toggleDisplay[isprofileDropdown])}"><div class="${"py-1 rounded-md bg-white shadow-xs"}" role="${"menu"}" aria-orientation="${"vertical"}" aria-labelledby="${"user-menu"}"><a href="${"#"}" class="${"block px-4 py-2 text-sm leading-5 text-gray-700\r\n                  hover:bg-gray-100 focus:outline-none focus:bg-gray-100\r\n                  transition duration-150 ease-in-out"}">Your Profile
                </a>
                <a href="${"#"}" class="${"block px-4 py-2 text-sm leading-5 text-gray-700\r\n                  hover:bg-gray-100 focus:outline-none focus:bg-gray-100\r\n                  transition duration-150 ease-in-out"}">Settings
                </a>
                <a href="${"#"}" class="${"block px-4 py-2 text-sm leading-5 text-gray-700\r\n                  hover:bg-gray-100 focus:outline-none focus:bg-gray-100\r\n                  transition duration-150 ease-in-out"}">Sign out
                </a></div></div></div>`
	})}</div></div></div>

  ${ ``}
</nav>`;
});

/* src\routes\Home.svelte generated by Svelte v3.23.0 */

const Home = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	return `<h1>Home</h1>
<p>Welcome to my website</p>`;
});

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

const css$2 = {
	code: "svg.svelte-c8tyih{stroke:currentColor;fill:currentColor;stroke-width:0;width:100%;height:auto;max-height:100%}",
	map: "{\"version\":3,\"file\":\"IconBase.svelte\",\"sources\":[\"IconBase.svelte\"],\"sourcesContent\":[\"<script>\\n  export let title = null;\\n  export let viewBox;\\n</script>\\n\\n<style>\\n  svg {\\n    stroke: currentColor;\\n    fill: currentColor;\\n    stroke-width: 0;\\n    width: 100%;\\n    height: auto;\\n    max-height: 100%;\\n  }  \\n</style>\\n\\n<svg xmlns=\\\"http://www.w3.org/2000/svg\\\" {viewBox}>\\n  {#if title}\\n    <title>{title}</title>\\n  {/if}\\n  <slot />\\n</svg>\\n\"],\"names\":[],\"mappings\":\"AAME,GAAG,cAAC,CAAC,AACH,MAAM,CAAE,YAAY,CACpB,IAAI,CAAE,YAAY,CAClB,YAAY,CAAE,CAAC,CACf,KAAK,CAAE,IAAI,CACX,MAAM,CAAE,IAAI,CACZ,UAAU,CAAE,IAAI,AAClB,CAAC\"}"
};

const IconBase = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	let { title = null } = $$props;
	let { viewBox } = $$props;
	if ($$props.title === void 0 && $$bindings.title && title !== void 0) $$bindings.title(title);
	if ($$props.viewBox === void 0 && $$bindings.viewBox && viewBox !== void 0) $$bindings.viewBox(viewBox);
	$$result.css.add(css$2);
	return `<svg xmlns="${"http://www.w3.org/2000/svg"}"${add_attribute("viewBox", viewBox, 0)} class="${"svelte-c8tyih"}">${title ? `<title>${escape(title)}</title>` : ``}${$$slots.default ? $$slots.default({}) : ``}</svg>`;
});

/* node_modules\svelte-icons\fa\FaPrint.svelte generated by Svelte v3.23.0 */

const FaPrint = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	return `${validate_component(IconBase, "IconBase").$$render($$result, Object.assign({ viewBox: "0 0 512 512" }, $$props), {}, {
		default: () => `<path d="${"M448 192V77.25c0-8.49-3.37-16.62-9.37-22.63L393.37 9.37c-6-6-14.14-9.37-22.63-9.37H96C78.33 0 64 14.33 64 32v160c-35.35 0-64 28.65-64 64v112c0 8.84 7.16 16 16 16h48v96c0 17.67 14.33 32 32 32h320c17.67 0 32-14.33 32-32v-96h48c8.84 0 16-7.16 16-16V256c0-35.35-28.65-64-64-64zm-64 256H128v-96h256v96zm0-224H128V64h192v48c0 8.84 7.16 16 16 16h48v96zm48 72c-13.25 0-24-10.75-24-24 0-13.26 10.75-24 24-24s24 10.74 24 24c0 13.25-10.75 24-24 24z"}"></path>`
	})}`;
});

/* node_modules\svelte-icons\fa\FaRegFileExcel.svelte generated by Svelte v3.23.0 */

const FaRegFileExcel = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	return `${validate_component(IconBase, "IconBase").$$render($$result, Object.assign({ viewBox: "0 0 384 512" }, $$props), {}, {
		default: () => `<path d="${"M369.9 97.9L286 14C277 5 264.8-.1 252.1-.1H48C21.5 0 0 21.5 0 48v416c0 26.5 21.5 48 48 48h288c26.5 0 48-21.5 48-48V131.9c0-12.7-5.1-25-14.1-34zM332.1 128H256V51.9l76.1 76.1zM48 464V48h160v104c0 13.3 10.7 24 24 24h104v288H48zm212-240h-28.8c-4.4 0-8.4 2.4-10.5 6.3-18 33.1-22.2 42.4-28.6 57.7-13.9-29.1-6.9-17.3-28.6-57.7-2.1-3.9-6.2-6.3-10.6-6.3H124c-9.3 0-15 10-10.4 18l46.3 78-46.3 78c-4.7 8 1.1 18 10.4 18h28.9c4.4 0 8.4-2.4 10.5-6.3 21.7-40 23-45 28.6-57.7 14.9 30.2 5.9 15.9 28.6 57.7 2.1 3.9 6.2 6.3 10.6 6.3H260c9.3 0 15-10 10.4-18L224 320c.7-1.1 30.3-50.5 46.3-78 4.7-8-1.1-18-10.3-18z"}"></path>`
	})}`;
});

/* src\components\datatable\Paginate.svelte generated by Svelte v3.23.0 */

function lastPageSelected(selected, pageCount) {
	return selected === pageCount - 1 || pageCount === 0;
}

function firstPageSelected(selected) {
	return selected === 0;
}

const Paginate = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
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
		selected = selected = selectedIndex;
		clickHandler(selected + 1);
	}

	function prevPage(e) {
		e.preventDefault();
		if (selected <= 0) return;
		selected = --selected;
		clickHandler(selected + 1);
	}

	function nextPage(e) {
		e.preventDefault();
		if (selected >= pageCount - 1) return;
		selected = ++selected;
		clickHandler(selected + 1);
	}

	if ($$props.selected === void 0 && $$bindings.selected && selected !== void 0) $$bindings.selected(selected);
	if ($$props.pageCount === void 0 && $$bindings.pageCount && pageCount !== void 0) $$bindings.pageCount(pageCount);
	if ($$props.pageRange === void 0 && $$bindings.pageRange && pageRange !== void 0) $$bindings.pageRange(pageRange);
	if ($$props.marginPages === void 0 && $$bindings.marginPages && marginPages !== void 0) $$bindings.marginPages(marginPages);
	if ($$props.containerClass === void 0 && $$bindings.containerClass && containerClass !== void 0) $$bindings.containerClass(containerClass);
	if ($$props.prevClass === void 0 && $$bindings.prevClass && prevClass !== void 0) $$bindings.prevClass(prevClass);
	if ($$props.disabledClass === void 0 && $$bindings.disabledClass && disabledClass !== void 0) $$bindings.disabledClass(disabledClass);
	if ($$props.nextClass === void 0 && $$bindings.nextClass && nextClass !== void 0) $$bindings.nextClass(nextClass);
	if ($$props.clickHandler === void 0 && $$bindings.clickHandler && clickHandler !== void 0) $$bindings.clickHandler(clickHandler);
	if ($$props.pages === void 0 && $$bindings.pages && pages !== void 0) $$bindings.pages(pages);
	if ($$props.handlePageSelected === void 0 && $$bindings.handlePageSelected && handlePageSelected !== void 0) $$bindings.handlePageSelected(handlePageSelected);
	if ($$props.prevPage === void 0 && $$bindings.prevPage && prevPage !== void 0) $$bindings.prevPage(prevPage);
	if ($$props.nextPage === void 0 && $$bindings.nextPage && nextPage !== void 0) $$bindings.nextPage(nextPage);
	pages = getPages(pageCount, selected);

	return `<div${add_attribute("class", containerClass, 0)}><button class="${escape(prevClass) + "\r\n    " + escape(firstPageSelected(selected) ? disabledClass : "")}">Prev
  </button>
  <button class="${escape(nextClass) + "\r\n    " + escape(lastPageSelected(selected, pageCount)
	? disabledClass
	: "")}">Next
  </button></div>`;
});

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

function getPaged(props, pred, paginated) {
	const { selectedPage } = paginated;           
	if (!pred || pred({page: selectedPage})) {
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
		paginatedRows = paginatedRows.slice((currentPage - 1) * currentPerPage, currentPerPage === -1 ? 
			paginatedRows.length + 1 : 
			currentPage * currentPerPage);
	}
	paginated.paginatedRows = paginatedRows;
}

function processRows(rows, searchText, paginated) {
	let computedRows = rows;
	const { currentPerPage, columns,
		sortable, sortColumn, sortType, 
		searchInput, exactSearch } = paginated;	

	if (!searchText) {
		searchText = searchInput;
	}

	if (sortable !== false && sortColumn > -1 && columns) {
		computedRows = computedRows.sort((x, y) => {
			if (!columns[sortColumn])
				return 0;

			const cook = (x) => {
				x = collect(x, columns[sortColumn].field);
				if (typeof(x) === 'string') {
					x = x.toLowerCase();
						if (columns[sortColumn].numeric)
						x = x.indexOf('.') >= 0 ? parseFloat(x) : parseInt(x);
				}
				return x;
			};

			x = cook(x);
			y = cook(y);

			return (x < y ? -1 : (x > y ? 1 : 0)) * (sortType === 'desc' ? -1 : 1);
		});
	}

	if (searchText) {
		const searchConfig = { keys: columns.map(c => c.field) };

		// Enable searching of numbers (non-string)
		// Temporary fix of https://github.com/krisk/Fuse/issues/144
		searchConfig.getFn = function (obj, path) {
			if(Number.isInteger(obj[path]))
			return JSON.stringify(obj[path]);
				return obj[path];
		};

		if (exactSearch) {
			//return only exact matches
			searchConfig.threshold = 0,
			searchConfig.distance = 0;
		}

		computedRows = (new Fuse(computedRows, searchConfig)).search(searchText);
	}

	paginated.pageCount = Math.ceil(computedRows.length / currentPerPage);
	paginated.rowCount = computedRows.length;
	paginateRows(computedRows, paginated);
}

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
var assign = Object.assign || function assign(target, value) {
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
function each$1(value, cb) {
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
  each$1(draft, function (prop) {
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
each$1(objectTraps, function (key, fn) {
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
    state.copy = assign(shallowCopy(state.base), state.drafts);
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
  each$1(state.assigned, function (key, assignedValue) {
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
  autoFreeze: typeof process !== "undefined" ? process.env.NODE_ENV !== "production" : verifyMinified.name === "verifyMinified",
  onAssign: null,
  onDelete: null,
  onCopy: null
};
var Immer = function Immer(config) {
  assign(this, configDefaults, config);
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
  assign(this, value ? modernProxy : legacyProxy);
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
        each$1(base, function (prop) {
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
          each$1(value, finalizeProperty);
        }

    if (isDraftProp && this$1.onAssign) {
      this$1.onAssign(state, prop, value);
    }
  };

  each$1(root, finalizeProperty);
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
//# sourceMappingURL=immer.module.js.map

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

const css$3 = {
	code: ".icon.svelte-tl1hp8{color:black;width:16px;height:16px}.truncate.svelte-tl1hp8{max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
	map: "{\"version\":3,\"file\":\"DataTable.svelte\",\"sources\":[\"DataTable.svelte\"],\"sourcesContent\":[\"<script>\\r\\n  import { beforeUpdate, createEventDispatcher, onMount } from \\\"svelte\\\";\\r\\n  import Fuse from \\\"fuse.js\\\";\\r\\n  import FaPrint from \\\"svelte-icons/fa/FaPrint.svelte\\\";\\r\\n  import FaRegFileExcel from \\\"svelte-icons/fa/FaRegFileExcel.svelte\\\";\\r\\n  import Paginate from \\\"./Paginate.svelte\\\";\\r\\n  import { debounce } from \\\"./debounce\\\";\\r\\n  import * as local from \\\"./local\\\";\\r\\n  import { collect, exportExcel, print, extractContent } from \\\"./data-grid\\\";\\r\\n  import { immerStore } from \\\"./stores\\\";\\r\\n  import { writable } from \\\"../../helpers/localStorageStore.js\\\";\\r\\n\\r\\n  export let title = \\\"\\\";\\r\\n  export let clickable = true;\\r\\n  export let printable = true;\\r\\n  export let exportable = true;\\r\\n  export let searchable = true;\\r\\n  export let searching = false;\\r\\n  export let searchInputRef = null;\\r\\n  export let searchInput = \\\"\\\";\\r\\n\\r\\n  export let columnToCustomize;\\r\\n  export let customizedTargetColor;\\r\\n\\r\\n  export let sortable = true;\\r\\n  export let sortColumn = -1;\\r\\n  export let sortType = \\\"desc\\\";\\r\\n\\r\\n  export let defaultPerPageStore = writable(\\\"defaultPerPageStore\\\", 0);\\r\\n  export let currentPerPage = 15;\\r\\n  export let perPageOptions = [];\\r\\n  export let currentPage = 1;\\r\\n  export let rowCount = 0;\\r\\n  export let pageCount = 0;\\r\\n  export let selected = 0;\\r\\n  export let perPage = [15, 20, 30, 40, 50];\\r\\n  export let paginate = { size: perPage[0], page: 1 };\\r\\n  export let defaultPerPage = $defaultPerPageStore;\\r\\n  export let exactSearch = false;\\r\\n\\r\\n  export let columns = [];\\r\\n  export let process = \\\"server\\\";\\r\\n  // local\\r\\n  export let rows = [];\\r\\n  export let paginatedRows = [];\\r\\n  // server\\r\\n  export let paged = { paginate: paginate };\\r\\n  export let getList = null;\\r\\n\\r\\n  const dispatch = createEventDispatcher();\\r\\n  const isServerProcess = process === \\\"server\\\";\\r\\n\\r\\n  const paginated = immerStore({\\r\\n    paginatedRows,\\r\\n    rows,\\r\\n    paginate,\\r\\n    size: currentPerPage,\\r\\n    page: currentPage\\r\\n  });\\r\\n\\r\\n  export const handleKeydown = e => {\\r\\n    if (e.key === \\\"/\\\" && e.altKey) {\\r\\n      searchInputRef.focus();\\r\\n      searchInput = \\\"\\\";\\r\\n    }\\r\\n  };\\r\\n\\r\\n  export function setSortIcon(index) {\\r\\n    if (!sortable) return;\\r\\n    if (sortColumn === index) {\\r\\n      sortType = sortType === \\\"asc\\\" ? \\\"desc\\\" : \\\"asc\\\";\\r\\n    } else {\\r\\n      sortType = \\\"asc\\\";\\r\\n      sortColumn = index;\\r\\n    }\\r\\n    (sortType = \\\"desc\\\"), (sortColumn = sortColumn);\\r\\n  }\\r\\n\\r\\n  export function setPerPageOptions() {\\r\\n    let options = perPage;\\r\\n    // Force numbers\\r\\n    options = options.map(v => parseInt(v));\\r\\n    // Set current page to first value\\r\\n    currentPerPage = options[0];\\r\\n    // Sort options\\r\\n    options.sort((a, b) => a - b);\\r\\n    // And add \\\"All\\\"\\r\\n    options.push(-1);\\r\\n    // If defaultPerPage is provided and it's a valid option, set as current per page\\r\\n    if (options.indexOf(defaultPerPage) > -1) {\\r\\n      currentPerPage = parseInt(defaultPerPage);\\r\\n    }\\r\\n    console.log(\\\"currentPerPage\\\", currentPerPage, options);\\r\\n    (currentPerPage = currentPerPage), (perPageOptions = options);\\r\\n  }\\r\\n\\r\\n  export function click(row) {\\r\\n    if (!clickable) {\\r\\n      return;\\r\\n    }\\r\\n    if (getSelection().toString()) {\\r\\n      // Return if some text is selected instead of firing the row-click event.\\r\\n      return;\\r\\n    }\\r\\n    dispatch(\\\"row-click\\\", row);\\r\\n  }\\r\\n\\r\\n  export function sort(index) {\\r\\n    if (index > -1) {\\r\\n      setSortIcon(index);\\r\\n      getPaged({ colName: columns[index].field, direction: sortType });\\r\\n    }\\r\\n  }\\r\\n\\r\\n  onMount(() => {\\r\\n    setPerPageOptions();\\r\\n    sort(0);\\r\\n  });\\r\\n\\r\\n  function getPagedLocal(props, pred) {\\r\\n    const values = local.getPaged(props, pred, {\\r\\n      paginate,\\r\\n      selected,\\r\\n      currentPage,\\r\\n      currentPerPage,\\r\\n      sortable,\\r\\n      sortColumn,\\r\\n      sortType,\\r\\n      searchInput,\\r\\n      exactSearch,\\r\\n      rowCount,\\r\\n      pageCount,\\r\\n      rows,\\r\\n      columns\\r\\n    });\\r\\n    ({\\r\\n      paginate,\\r\\n      selected,\\r\\n      currentPage,\\r\\n      currentPerPage,\\r\\n      sortable,\\r\\n      sortColumn,\\r\\n      sortType,\\r\\n      searchInput,\\r\\n      exactSearch,\\r\\n      rowCount,\\r\\n      pageCount,\\r\\n      rows,\\r\\n      paginatedRows\\r\\n    } = values);\\r\\n    update(paginatedRows, currentPerPage, selectedPage);\\r\\n  }\\r\\n\\r\\n  function getPagedServer(props, pred, paged, cb) {\\r\\n    const { paginate, getList } = paged;\\r\\n    if (getList && (!pred || pred(paginate))) {\\r\\n      const p = Object.assign({}, paginate, props);\\r\\n      getList(p).then(data => {\\r\\n        console.log(\\\"getPagedServer \\\", data);\\r\\n        cb(data);\\r\\n      });\\r\\n    }\\r\\n  }\\r\\n\\r\\n  function updateServer(paged) {\\r\\n    const { paginate } = paged;\\r\\n    rowCount = paginate.total;\\r\\n    pageCount = paginate.pages;\\r\\n    currentPage = paginate.page;\\r\\n    if (paged.getList) {\\r\\n      getList = paged.getList;\\r\\n    }\\r\\n  }\\r\\n\\r\\n  function updatePaged(data) {\\r\\n    updateServer(data);\\r\\n    update(data.rows, data.paginate.size, data.paginate.page);\\r\\n  }\\r\\n\\r\\n  function getPaged(props, pred) {\\r\\n    console.log(\\\"props\\\", props);\\r\\n\\r\\n    if (isServerProcess) {\\r\\n      getPagedServer(props, pred, { paginate, getList }, updatePaged);\\r\\n    } else {\\r\\n      getPagedLocal(props, pred);\\r\\n    }\\r\\n  }\\r\\n\\r\\n  $: selectedPage = selected + 1;\\r\\n  let previous;\\r\\n  function update(paginatedRows, size, page) {\\r\\n    paginated.update($paginated => {\\r\\n      $paginated.paginatedRows = paginatedRows;\\r\\n      $paginated.rows = rows;\\r\\n      $paginated.size = size;\\r\\n      $paginated.page = page;\\r\\n    });\\r\\n    previous = $paginated;\\r\\n  }\\r\\n\\r\\n  $: {\\r\\n    if (previous) {\\r\\n      if (!isServerProcess && rows !== previous.rows) {\\r\\n        getPaged({ rows });\\r\\n      }\\r\\n      if (currentPerPage !== previous.size) {\\r\\n        getPaged({ size: currentPerPage });\\r\\n        defaultPerPageStore.set(currentPerPage);\\r\\n      }\\r\\n      if (selectedPage !== previous.page) {\\r\\n        getPaged({ page: selectedPage }, x => x.page != selectedPage);\\r\\n        paginate.page = selectedPage;\\r\\n      }\\r\\n    }\\r\\n    previous = $paginated;\\r\\n  }\\r\\n\\r\\n  let prevPaged;\\r\\n  $: if (paged.rows && paged !== prevPaged) {\\r\\n    updatePaged(paged);\\r\\n    prevPaged = paged;\\r\\n  }\\r\\n\\r\\n  let prevSearchInput = \\\"\\\";\\r\\n  beforeUpdate(() => {\\r\\n    if (searchInput != prevSearchInput) {\\r\\n      debounce(() => {\\r\\n        if (searchInput != prevSearchInput) {\\r\\n          console.log(\\\"searchInput changed\\\", searchInput);\\r\\n          getPaged({ searchText: searchInput });\\r\\n          prevSearchInput = searchInput;\\r\\n        }\\r\\n      }, 400)();\\r\\n    }\\r\\n  });\\r\\n</script>\\r\\n\\r\\n<!-- component starts here -->\\r\\n<div class=\\\"container mx-auto px-4 sm:px-8\\\">\\r\\n  <div class=\\\"py-8\\\">\\r\\n    <div>\\r\\n      <h2 class=\\\"text-2xl font-semibold leading-tight\\\">{title}</h2>\\r\\n    </div>\\r\\n    <div class=\\\"my-2 flex sm:flex-row flex-col\\\">\\r\\n      <div class=\\\"flex flex-row mb-1 sm:mb-0\\\">\\r\\n        <div class=\\\"relative\\\">\\r\\n          <select\\r\\n            class=\\\"h-10 rounded-l border block w-full bg-white border-gray-400\\r\\n            border-dotted text-gray-700 py-2 px-2 leading-tight\\r\\n            focus:outline-none focus:bg-white focus:border-gray-500\\\"\\r\\n            bind:value=\\\"{currentPerPage}\\\">\\r\\n            {#each perPageOptions as option, x}\\r\\n              <option value=\\\"{option}\\\">{option === -1 ? 'All' : option}</option>\\r\\n            {/each}\\r\\n          </select>\\r\\n        </div>\\r\\n      </div>\\r\\n      <div class=\\\"block relative\\\">\\r\\n        <span class=\\\"h-full absolute inset-y-0 left-0 flex items-center pl-2\\\">\\r\\n          <svg viewBox=\\\"0 0 24 24\\\" class=\\\"h-4 w-4 fill-current text-gray-500\\\">\\r\\n            <path\\r\\n              d=\\\"M10 4a6 6 0 100 12 6 6 0 000-12zm-8 6a8 8 0 1114.32 4.906l5.387\\r\\n              5.387a1 1 0 01-1.414 1.414l-5.387-5.387A8 8 0 012 10z\\\"></path>\\r\\n          </svg>\\r\\n        </span>\\r\\n        <input\\r\\n          placeholder=\\\"Search\\\"\\r\\n          type=\\\"search\\\"\\r\\n          id=\\\"search-input\\\"\\r\\n          bind:this=\\\"{searchInputRef}\\\"\\r\\n          bind:value=\\\"{searchInput}\\\"\\r\\n          class=\\\"appearance-none rounded-r rounded-l sm:rounded-l-none border\\r\\n          border-gray-400 border-dashed block pl-8 pr-8 py-2 h-10 w-full\\r\\n          bg-white text-sm placeholder-gray-400 text-gray-700 focus:bg-white\\r\\n          focus:placeholder-gray-600 focus:text-gray-700 focus:outline-none\\\" />\\r\\n      </div>\\r\\n      {#if printable}\\r\\n        <div class=\\\"mx-2 h-10 w-10 bg-gray-300 hover:bg-gray-400 rounded\\\">\\r\\n          <a href=\\\"#!\\\" on:click=\\\"{() => print(columns, rows)}\\\">\\r\\n            <div class=\\\"h-6 w-6 mx-auto my-2 text-gray-800\\\">\\r\\n              <FaPrint />\\r\\n            </div>\\r\\n          </a>\\r\\n        </div>\\r\\n      {/if}\\r\\n      {#if exportable}\\r\\n        <div class=\\\"h-10 w-10 bg-gray-300 hover:bg-gray-400 rounded\\\">\\r\\n          <a href=\\\"#!\\\" on:click=\\\"{() => exportExcel(columns, rows, title)}\\\">\\r\\n            <div class=\\\"h-6 w-6 mx-auto my-2 text-gray-800\\\">\\r\\n              <FaRegFileExcel />\\r\\n            </div>\\r\\n          </a>\\r\\n        </div>\\r\\n      {/if}\\r\\n\\r\\n      <div class=\\\"flex ml-auto\\\">\\r\\n        <slot />\\r\\n      </div>\\r\\n    </div>\\r\\n\\r\\n    <div class=\\\"-mx-4 sm:-mx-8 px-4 sm:px-8 py-4 overflow-x-auto\\\">\\r\\n      <div class=\\\"inline-block min-w-full shadow-md rounded-lg overflow-hidden\\\">\\r\\n        <table class=\\\"min-w-full leading-normal\\\">\\r\\n          <thead>\\r\\n            <tr>\\r\\n              {#each columns as column, x}\\r\\n                <th\\r\\n                  on:click=\\\"{() => sort(x)}\\\"\\r\\n                  class=\\\"{sortable ? 'sorting ' : ''}\\r\\n                  {sortColumn === x ? (sortType === 'desc' ? 'sorting-desc' : 'sorting-asc') : ''}\\r\\n                  {column.numeric ? 'hidden numeric' : ''} px-5 py-3 border-b-2\\r\\n                  border-gray-200 bg-gray-100 text-left text-xs font-semibold\\r\\n                  text-gray-600 uppercase tracking-wider\\\"\\r\\n                  style=\\\"width: {column.width ? column.width : 'auto'}\\\">\\r\\n                  {column.label}\\r\\n                </th>\\r\\n              {/each}\\r\\n            </tr>\\r\\n          </thead>\\r\\n          <tbody>\\r\\n            {#each $paginated.paginatedRows as row, y}\\r\\n              <tr\\r\\n                class=\\\"{clickable ? 'clickable' : ''}\\\"\\r\\n                on:click=\\\"{e => click({ target: e.target, row })}\\\">\\r\\n                {#each columns as column, x}\\r\\n                  <td\\r\\n                    class=\\\"pl-5 border-b {column.numeric ? 'hidden numeric' : ''}\\r\\n                    border-gray-200 bg-white text-sm\\\">\\r\\n                    {#if columnToCustomize && String(column.field).includes(columnToCustomize)}\\r\\n                      {#if customizedTargetColor}\\r\\n                        <span\\r\\n                          class=\\\"relative inline-block px-3 py-1 font-semibold\\r\\n                          text-{collect(customizedTargetColor, extractContent(collect(row, column.field)))}-900\\r\\n                          leading-tight\\\">\\r\\n                          <span\\r\\n                            aria-hidden\\r\\n                            class=\\\"absolute inset-0 bg-{collect(customizedTargetColor, extractContent(collect(row, column.field)))}-200\\r\\n                            opacity-50 rounded-full\\\"></span>\\r\\n                          <p class=\\\" truncate relative\\\">\\r\\n                            {#if column.html}\\r\\n                              {@html collect(row, column.field)}\\r\\n                            {:else}{collect(row, column.field)}{/if}\\r\\n                          </p>\\r\\n                        </span>\\r\\n                      {/if}\\r\\n                    {:else}\\r\\n                      <p class=\\\"truncate text-gray-900 whitespace-no-wrap\\\">\\r\\n                        {#if column.html}\\r\\n                          {@html collect(row, column.field)}\\r\\n                        {:else}{collect(row, column.field)}{/if}\\r\\n                      </p>\\r\\n                    {/if}\\r\\n                  </td>\\r\\n                {/each}\\r\\n              </tr>\\r\\n            {/each}\\r\\n          </tbody>\\r\\n        </table>\\r\\n        <div\\r\\n          class=\\\"px-5 py-5 bg-white border-t flex flex-col xs:flex-row\\r\\n          items-center xs:justify-between \\\">\\r\\n          <span class=\\\"text-xs xs:text-sm text-gray-900\\\">\\r\\n            Showing {(currentPage - 1) * currentPerPage ? (currentPage - 1) * currentPerPage : 1}\\r\\n            to {Math.min(rowCount, currentPerPage * currentPage)} of {rowCount}\\r\\n            entries\\r\\n          </span>\\r\\n          <div class=\\\"inline-flex mt-2 xs:mt-0\\\">\\r\\n            <Paginate\\r\\n              bind:pageCount\\r\\n              marginPages=\\\"2\\\"\\r\\n              pageRange=\\\"4\\\"\\r\\n              bind:selected\\r\\n              containerClass=\\\"inline-flex mt-2 xs:mt-0\\\"\\r\\n              prevClass=\\\"text-sm mr-2 shadow bg-gray-300 hover:bg-gray-400\\r\\n              text-gray-800 font-semibold py-2 px-4 rounded-l\\\"\\r\\n              nextClass=\\\"text-sm bg-gray-300 hover:bg-gray-400 text-gray-800\\r\\n              font-semibold py-2 px-4 shadow rounded-r\\\">\\r\\n              <button>Prev</button>\\r\\n              <button>Next</button>\\r\\n            </Paginate>\\r\\n          </div>\\r\\n        </div>\\r\\n      </div>\\r\\n    </div>\\r\\n  </div>\\r\\n</div>\\r\\n<!-- component ends here -->\\r\\n\\r\\n<svelte:window on:keydown=\\\"{handleKeydown}\\\" />\\r\\n\\r\\n<style>\\r\\n  .icon {\\r\\n    color: black;\\r\\n    width: 16px;\\r\\n    height: 16px;\\r\\n  }\\r\\n\\r\\n  .truncate {\\r\\n    max-width: 200px;\\r\\n    white-space: nowrap;\\r\\n    overflow: hidden;\\r\\n    text-overflow: ellipsis;\\r\\n  }\\r\\n</style>\\r\\n\"],\"names\":[],\"mappings\":\"AAwYE,KAAK,cAAC,CAAC,AACL,KAAK,CAAE,KAAK,CACZ,KAAK,CAAE,IAAI,CACX,MAAM,CAAE,IAAI,AACd,CAAC,AAED,SAAS,cAAC,CAAC,AACT,SAAS,CAAE,KAAK,CAChB,WAAW,CAAE,MAAM,CACnB,QAAQ,CAAE,MAAM,CAChB,aAAa,CAAE,QAAQ,AACzB,CAAC\"}"
};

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

const DataTable = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	let $defaultPerPageStore;
	let $paginated;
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
	$defaultPerPageStore = get_store_value(defaultPerPageStore);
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

	$paginated = get_store_value(paginated);

	const handleKeydown = e => {
		if (e.key === "/" && e.altKey) {
			searchInputRef.focus();
			searchInput = "";
		}
	};

	function setSortIcon(index) {
		if (!sortable) return;

		if (sortColumn === index) {
			sortType = sortType === "asc" ? "desc" : "asc";
		} else {
			sortType = "asc";
			sortColumn = index;
		}

		(sortType = "desc", sortColumn = sortColumn);
	}

	function setPerPageOptions() {
		let options = perPage;

		// Force numbers
		options = options.map(v => parseInt(v));

		// Set current page to first value
		currentPerPage = options[0];

		// Sort options
		options.sort((a, b) => a - b);

		// And add "All"
		options.push(-1);

		// If defaultPerPage is provided and it's a valid option, set as current per page
		if (options.indexOf(defaultPerPage) > -1) {
			currentPerPage = parseInt(defaultPerPage);
		}

		console.log("currentPerPage", currentPerPage, options);
		(currentPerPage = currentPerPage, perPageOptions = options);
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
		sort(0);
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

		({ paginate, selected, currentPage, currentPerPage, sortable, sortColumn, sortType, searchInput, exactSearch, rowCount, pageCount, rows, paginatedRows } = values);
		update(paginatedRows, currentPerPage, selectedPage);
	}

	function updateServer(paged) {
		const { paginate } = paged;
		rowCount = paginate.total;
		pageCount = paginate.pages;
		currentPage = paginate.page;

		if (paged.getList) {
			getList = paged.getList;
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

		previous = $paginated;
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

	if ($$props.title === void 0 && $$bindings.title && title !== void 0) $$bindings.title(title);
	if ($$props.clickable === void 0 && $$bindings.clickable && clickable !== void 0) $$bindings.clickable(clickable);
	if ($$props.printable === void 0 && $$bindings.printable && printable !== void 0) $$bindings.printable(printable);
	if ($$props.exportable === void 0 && $$bindings.exportable && exportable !== void 0) $$bindings.exportable(exportable);
	if ($$props.searchable === void 0 && $$bindings.searchable && searchable !== void 0) $$bindings.searchable(searchable);
	if ($$props.searching === void 0 && $$bindings.searching && searching !== void 0) $$bindings.searching(searching);
	if ($$props.searchInputRef === void 0 && $$bindings.searchInputRef && searchInputRef !== void 0) $$bindings.searchInputRef(searchInputRef);
	if ($$props.searchInput === void 0 && $$bindings.searchInput && searchInput !== void 0) $$bindings.searchInput(searchInput);
	if ($$props.columnToCustomize === void 0 && $$bindings.columnToCustomize && columnToCustomize !== void 0) $$bindings.columnToCustomize(columnToCustomize);
	if ($$props.customizedTargetColor === void 0 && $$bindings.customizedTargetColor && customizedTargetColor !== void 0) $$bindings.customizedTargetColor(customizedTargetColor);
	if ($$props.sortable === void 0 && $$bindings.sortable && sortable !== void 0) $$bindings.sortable(sortable);
	if ($$props.sortColumn === void 0 && $$bindings.sortColumn && sortColumn !== void 0) $$bindings.sortColumn(sortColumn);
	if ($$props.sortType === void 0 && $$bindings.sortType && sortType !== void 0) $$bindings.sortType(sortType);
	if ($$props.defaultPerPageStore === void 0 && $$bindings.defaultPerPageStore && defaultPerPageStore !== void 0) $$bindings.defaultPerPageStore(defaultPerPageStore);
	if ($$props.currentPerPage === void 0 && $$bindings.currentPerPage && currentPerPage !== void 0) $$bindings.currentPerPage(currentPerPage);
	if ($$props.perPageOptions === void 0 && $$bindings.perPageOptions && perPageOptions !== void 0) $$bindings.perPageOptions(perPageOptions);
	if ($$props.currentPage === void 0 && $$bindings.currentPage && currentPage !== void 0) $$bindings.currentPage(currentPage);
	if ($$props.rowCount === void 0 && $$bindings.rowCount && rowCount !== void 0) $$bindings.rowCount(rowCount);
	if ($$props.pageCount === void 0 && $$bindings.pageCount && pageCount !== void 0) $$bindings.pageCount(pageCount);
	if ($$props.selected === void 0 && $$bindings.selected && selected !== void 0) $$bindings.selected(selected);
	if ($$props.perPage === void 0 && $$bindings.perPage && perPage !== void 0) $$bindings.perPage(perPage);
	if ($$props.paginate === void 0 && $$bindings.paginate && paginate !== void 0) $$bindings.paginate(paginate);
	if ($$props.defaultPerPage === void 0 && $$bindings.defaultPerPage && defaultPerPage !== void 0) $$bindings.defaultPerPage(defaultPerPage);
	if ($$props.exactSearch === void 0 && $$bindings.exactSearch && exactSearch !== void 0) $$bindings.exactSearch(exactSearch);
	if ($$props.columns === void 0 && $$bindings.columns && columns !== void 0) $$bindings.columns(columns);
	if ($$props.process === void 0 && $$bindings.process && process !== void 0) $$bindings.process(process);
	if ($$props.rows === void 0 && $$bindings.rows && rows !== void 0) $$bindings.rows(rows);
	if ($$props.paginatedRows === void 0 && $$bindings.paginatedRows && paginatedRows !== void 0) $$bindings.paginatedRows(paginatedRows);
	if ($$props.paged === void 0 && $$bindings.paged && paged !== void 0) $$bindings.paged(paged);
	if ($$props.getList === void 0 && $$bindings.getList && getList !== void 0) $$bindings.getList(getList);
	if ($$props.handleKeydown === void 0 && $$bindings.handleKeydown && handleKeydown !== void 0) $$bindings.handleKeydown(handleKeydown);
	if ($$props.setSortIcon === void 0 && $$bindings.setSortIcon && setSortIcon !== void 0) $$bindings.setSortIcon(setSortIcon);
	if ($$props.setPerPageOptions === void 0 && $$bindings.setPerPageOptions && setPerPageOptions !== void 0) $$bindings.setPerPageOptions(setPerPageOptions);
	if ($$props.click === void 0 && $$bindings.click && click !== void 0) $$bindings.click(click);
	if ($$props.sort === void 0 && $$bindings.sort && sort !== void 0) $$bindings.sort(sort);
	$$result.css.add(css$3);
	let $$settled;
	let $$rendered;

	do {
		$$settled = true;
		$defaultPerPageStore = get_store_value(defaultPerPageStore);
		$paginated = get_store_value(paginated);
		let selectedPage = selected + 1;

		 {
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
						paginate.page = selectedPage;
					}
				}

				previous = $paginated;
			}
		}

		 {
			if (paged.rows && paged !== prevPaged) {
				updatePaged(paged);
				prevPaged = paged;
			}
		}

		$$rendered = `
<div class="${"container mx-auto px-4 sm:px-8"}"><div class="${"py-8"}"><div><h2 class="${"text-2xl font-semibold leading-tight"}">${escape(title)}</h2></div>
    <div class="${"my-2 flex sm:flex-row flex-col"}"><div class="${"flex flex-row mb-1 sm:mb-0"}"><div class="${"relative"}"><select class="${"h-10 rounded-l border block w-full bg-white border-gray-400\r\n            border-dotted text-gray-700 py-2 px-2 leading-tight\r\n            focus:outline-none focus:bg-white focus:border-gray-500"}"${add_attribute("value", currentPerPage, 1)}>${each(perPageOptions, (option, x) => `<option${add_attribute("value", option, 0)}>${escape(option === -1 ? "All" : option)}</option>`)}</select></div></div>
      <div class="${"block relative"}"><span class="${"h-full absolute inset-y-0 left-0 flex items-center pl-2"}"><svg viewBox="${"0 0 24 24"}" class="${"h-4 w-4 fill-current text-gray-500"}"><path d="${"M10 4a6 6 0 100 12 6 6 0 000-12zm-8 6a8 8 0 1114.32 4.906l5.387\r\n              5.387a1 1 0 01-1.414 1.414l-5.387-5.387A8 8 0 012 10z"}"></path></svg></span>
        <input placeholder="${"Search"}" type="${"search"}" id="${"search-input"}" class="${"appearance-none rounded-r rounded-l sm:rounded-l-none border\r\n          border-gray-400 border-dashed block pl-8 pr-8 py-2 h-10 w-full\r\n          bg-white text-sm placeholder-gray-400 text-gray-700 focus:bg-white\r\n          focus:placeholder-gray-600 focus:text-gray-700 focus:outline-none"}"${add_attribute("this", searchInputRef, 1)}${add_attribute("value", searchInput, 1)}></div>
      ${printable
		? `<div class="${"mx-2 h-10 w-10 bg-gray-300 hover:bg-gray-400 rounded"}"><a href="${"#!"}"><div class="${"h-6 w-6 mx-auto my-2 text-gray-800"}">${validate_component(FaPrint, "FaPrint").$$render($$result, {}, {}, {})}</div></a></div>`
		: ``}
      ${exportable
		? `<div class="${"h-10 w-10 bg-gray-300 hover:bg-gray-400 rounded"}"><a href="${"#!"}"><div class="${"h-6 w-6 mx-auto my-2 text-gray-800"}">${validate_component(FaRegFileExcel, "FaRegFileExcel").$$render($$result, {}, {}, {})}</div></a></div>`
		: ``}

      <div class="${"flex ml-auto"}">${$$slots.default ? $$slots.default({}) : ``}</div></div>

    <div class="${"-mx-4 sm:-mx-8 px-4 sm:px-8 py-4 overflow-x-auto"}"><div class="${"inline-block min-w-full shadow-md rounded-lg overflow-hidden"}"><table class="${"min-w-full leading-normal"}"><thead><tr>${each(columns, (column, x) => `<th class="${escape(sortable ? "sorting " : "") + "\r\n                  " + escape(sortColumn === x
		? sortType === "desc" ? "sorting-desc" : "sorting-asc"
		: "") + "\r\n                  " + escape(column.numeric ? "hidden numeric" : "") + " px-5 py-3 border-b-2\r\n                  border-gray-200 bg-gray-100 text-left text-xs font-semibold\r\n                  text-gray-600 uppercase tracking-wider"}" style="${"width: " + escape(column.width ? column.width : "auto")}">${escape(column.label)}
                </th>`)}</tr></thead>
          <tbody>${each($paginated.paginatedRows, (row, y) => `<tr${add_attribute("class", clickable ? "clickable" : "", 0)}>${each(columns, (column, x) => `<td class="${"pl-5 border-b " + escape(column.numeric ? "hidden numeric" : "") + "\r\n                    border-gray-200 bg-white text-sm"}">${columnToCustomize && String(column.field).includes(columnToCustomize)
		? `${customizedTargetColor
			? `<span class="${"relative inline-block px-3 py-1 font-semibold\r\n                          text-" + escape(collect(customizedTargetColor, extractContent(collect(row, column.field)))) + "-900\r\n                          leading-tight" + " svelte-tl1hp8"}"><span aria-hidden class="${"absolute inset-0 bg-" + escape(collect(customizedTargetColor, extractContent(collect(row, column.field)))) + "-200\r\n                            opacity-50 rounded-full" + " svelte-tl1hp8"}"></span>
                          <p class="${" truncate relative svelte-tl1hp8"}">${column.html
				? `${collect(row, column.field)}`
				: `${escape(collect(row, column.field))}`}</p>
                        </span>`
			: ``}`
		: `<p class="${"truncate text-gray-900 whitespace-no-wrap svelte-tl1hp8"}">${column.html
			? `${collect(row, column.field)}`
			: `${escape(collect(row, column.field))}`}
                      </p>`}
                  </td>`)}
              </tr>`)}</tbody></table>
        <div class="${"px-5 py-5 bg-white border-t flex flex-col xs:flex-row\r\n          items-center xs:justify-between "}"><span class="${"text-xs xs:text-sm text-gray-900"}">Showing ${escape((currentPage - 1) * currentPerPage
		? (currentPage - 1) * currentPerPage
		: 1)}
            to ${escape(Math.min(rowCount, currentPerPage * currentPage))} of ${escape(rowCount)}
            entries
          </span>
          <div class="${"inline-flex mt-2 xs:mt-0"}">${validate_component(Paginate, "Paginate").$$render(
			$$result,
			{
				marginPages: "2",
				pageRange: "4",
				containerClass: "inline-flex mt-2 xs:mt-0",
				prevClass: "text-sm mr-2 shadow bg-gray-300 hover:bg-gray-400\r\n              text-gray-800 font-semibold py-2 px-4 rounded-l",
				nextClass: "text-sm bg-gray-300 hover:bg-gray-400 text-gray-800\r\n              font-semibold py-2 px-4 shadow rounded-r",
				pageCount,
				selected
			},
			{
				pageCount: $$value => {
					pageCount = $$value;
					$$settled = false;
				},
				selected: $$value => {
					selected = $$value;
					$$settled = false;
				}
			},
			{
				default: () => `<button>Prev</button>
              <button>Next</button>`
			}
		)}</div></div></div></div></div></div>


`;
	} while (!$$settled);

	return $$rendered;
});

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
    this.isSpeedy = options.speedy === undefined ? process.env.NODE_ENV === 'production' : options.speedy;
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
        if (process.env.NODE_ENV !== 'production') {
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

  if (process.env.NODE_ENV !== 'production') {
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

      if (process.env.NODE_ENV !== 'production' && serialized.map !== undefined) {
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

        if ( // using === development instead of !== production
        // because if people do ssr in tests, the source maps showing up would be annoying
        process.env.NODE_ENV === 'development' && serialized.map !== undefined) {
          return rules + serialized.map;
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

  if (process.env.NODE_ENV !== 'production') {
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

if (process.env.NODE_ENV !== 'production') {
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
    if (process.env.NODE_ENV !== 'production' && interpolation.toString() === 'NO_COMPONENT_SELECTOR') {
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

          if (process.env.NODE_ENV !== 'production' && interpolation.map !== undefined) {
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
        } else if (process.env.NODE_ENV !== 'production') {
          console.error('Functions that are interpolated in css calls will be stringified.\n' + 'If you want to have a css call based on props, create a function that returns a css call like this\n' + 'let dynamicStyle = (props) => css`color: ${props.color}`\n' + 'It can be called directly with props or interpolated in a styled call like this\n' + "let SomeComponent = styled('div')`${dynamicStyle}`");
        }

        break;
      }

    case 'string':
      if (process.env.NODE_ENV !== 'production') {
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

  if (process.env.NODE_ENV !== 'production' && couldBeSelectorInterpolation && shouldWarnAboutInterpolatingClassNameFromCss && cached !== undefined) {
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
        if (_key === 'NO_COMPONENT_SELECTOR' && process.env.NODE_ENV !== 'production') {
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
                if (process.env.NODE_ENV !== 'production' && _key === 'undefined') {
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

if (process.env.NODE_ENV !== 'production') {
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
    if (process.env.NODE_ENV !== 'production' && strings[0] === undefined) {
      console.error(ILLEGAL_ESCAPE_SEQUENCE_ERROR);
    }

    styles += strings[0];
  } // we start at 1 since we've already handled the first arg


  for (var i = 1; i < args.length; i++) {
    styles += handleInterpolation(mergedProps, registered, args[i], styles.charCodeAt(styles.length - 1) === 46);

    if (stringMode) {
      if (process.env.NODE_ENV !== 'production' && strings[i] === undefined) {
        console.error(ILLEGAL_ESCAPE_SEQUENCE_ERROR);
      }

      styles += strings[i];
    }
  }

  var sourceMap;

  if (process.env.NODE_ENV !== 'production') {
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

  if (process.env.NODE_ENV !== 'production') {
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

  return {
    name: name,
    styles: styles,
    next: cursor
  };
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
    if (process.env.NODE_ENV !== 'production' && this.ctr !== 0) {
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
    css$4 = _createEmotion.css;

/* node_modules\svelte-loading-spinners\src\Circle2.svelte generated by Svelte v3.23.0 */

const Circle2 = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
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

	const circle = css$4`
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

	if ($$props.size === void 0 && $$bindings.size && size !== void 0) $$bindings.size(size);
	if ($$props.unit === void 0 && $$bindings.unit && unit !== void 0) $$bindings.unit(unit);
	if ($$props.colorOuter === void 0 && $$bindings.colorOuter && colorOuter !== void 0) $$bindings.colorOuter(colorOuter);
	if ($$props.colorCenter === void 0 && $$bindings.colorCenter && colorCenter !== void 0) $$bindings.colorCenter(colorCenter);
	if ($$props.colorInner === void 0 && $$bindings.colorInner && colorInner !== void 0) $$bindings.colorInner(colorInner);
	return `<div class="${escape(circle) + " " + escape($$props.class)}"></div>`;
});

/* src\components\Spinner.svelte generated by Svelte v3.23.0 */

const Spinner = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	return `<div class="${"flex flex-wrap absolute top-2 right-0"}"><div class="${"px-4 m-2"}">${validate_component(Circle2, "Circle2").$$render($$result, {}, {}, {})}</div></div>`;
});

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

var columns = [
    // Array of objects
    {
        label: "clientid", // Column name
        field: "clientid", // Field name from row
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
        label: "Phone", // Column name
        field: "phone", // Field name from row
        numeric: false, // Affects sorting
        html: false // Escapes output if false.
    },
    {
        label: "Email", // Column name
        field: "email", // Field name from row
        numeric: false, // Affects sorting
        html: false // Escapes output if false.
    },
    {
        label: "Employee",
        field: "employeename",
        numeric: false,
        html: false
    },
    {
        label: "Action",
        field: function (data) {
            return (
                '<div class="py-2">' +
                '<Button name="editClientBtn" class="text-sm mr-2 shadow bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded">Edit</Button>'
                +
                '<Button name="deleteClientBtn" class="text-sm mr-2 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 shadow rounded">Delete</Button>'
                + '</div>'
            );
        },
        numeric: false,
        html: true
    },
    {
        label: "Invoice",
        field: function (data) {
            return (
                '<div class="py-2">' +
                '<Button name="invoiceClientBtn" class="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 shadow rounded">Invoice</Button>'
                + '</div>'
            );
        },
        numeric: false,
        html: true
    }
];

/* src\routes\Clients.svelte generated by Svelte v3.23.0 */
let printable = false;
let exportable = false;

const Clients = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	let fetchClients;
	let clientsData;
	let isMounted;

	const fetchData = () => {
		if (isMounted) {
			fetchClients = getData("http://localhost/doc-api/client/read");

			(async function () {
				clientsData = await fetchClients;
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

	let $$settled;
	let $$rendered;

	do {
		$$settled = true;

		$$rendered = `${validate_component(Tailwindcss, "Tailwindcss").$$render($$result, {}, {}, {})}

<div>${(function (__value) {
			if (is_promise(__value)) return `
    ${validate_component(Spinner, "Spinner").$$render($$result, {}, {}, {})}
  `;

			return (function () {
				return `

  `;
			})();
		})(fetchClients)}

  ${ `<div>${validate_component(DataTable, "Datatable").$$render(
				$$result,
				{
					rows: clientsData,
					title: "Clients",
					columns,
					process: "local",
					printable,
					exportable
				},
				{},
				{
					default: () => `<button class="${"text-sm bg-gray-300 hover:bg-gray-400 text-gray-800\r\n          font-semibold shadow py-2 px-4 rounded"}">Add new client
        </button>`
				}
			)}</div>`
		}</div>

`;
	} while (!$$settled);

	return $$rendered;
});

var columns$1 = [
  // Array of objects
  {
    label: "Clients", // Column name
    field: "clientname", // Field name from row
    numeric: false, // Affects sorting
    html: false, // Escapes output if false.
  },
  {
    label: "Amount Due", // Column name
    field: "awss", // Field name from row
    numeric: true, // Affects sorting
    html: false, // Escapes output if false.
  },
  {
    label: "Amount Due",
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
    label: "Invoice No.",
    field: "id",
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

/* src\routes\collections\bww.svelte generated by Svelte v3.23.0 */

const Bww = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	let isMounted;
	let invoicesData;
	let fetchInvoices;

	const fetchData = () => {
		if (isMounted) {
			fetchInvoices = getData("http://localhost/doc-api/invoice/read/bww");

			(async function () {
				invoicesData = await fetchInvoices;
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

	return `<div>${(function (__value) {
		if (is_promise(__value)) return `
    ${validate_component(Spinner, "Spinner").$$render($$result, {}, {}, {})}
  `;

		return (function () {
			return ``;
		})();
	})(fetchInvoices)}
  <div>${validate_component(DataTable, "Datatable").$$render(
		$$result,
		{
			title: "Buffalo's Collection of May 2020",
			rows: invoicesData,
			columns: columns$1,
			process: "local",
			columnToCustomize: "statusInfo",
			customizedTargetColor: {
				Late: "yellow",
				Due: "red",
				Paid: "green"
			}
		},
		{},
		{}
	)}</div></div>`;
});

/* src\routes\collections\itec.svelte generated by Svelte v3.23.0 */

const Itec = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	let isMounted;
	let invoicesData;
	let fetchInvoices;

	const fetchData = () => {
		if (isMounted) {
			fetchInvoices = getData("http://localhost/doc-api/invoice/read/itec");

			(async function () {
				invoicesData = await fetchInvoices;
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

	return `<div>${(function (__value) {
		if (is_promise(__value)) return `
    ${validate_component(Spinner, "Spinner").$$render($$result, {}, {}, {})}
  `;

		return (function () {
			return ``;
		})();
	})(fetchInvoices)}
  <div>${validate_component(DataTable, "Datatable").$$render(
		$$result,
		{
			title: "iTec's Collection of May 2020",
			rows: invoicesData,
			columns: columns$1,
			process: "local",
			columnToCustomize: "status",
			customizedTargetColor: {
				Late: "yellow",
				Due: "red",
				Paid: "green"
			}
		},
		{},
		{}
	)}</div></div>`;
});

/* src\routes\collections\thread.svelte generated by Svelte v3.23.0 */

const Thread = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	let isMounted;
	let invoicesData;
	let fetchInvoices;

	const fetchData = () => {
		if (isMounted) {
			fetchInvoices = getData("http://localhost/doc-api/invoice/read/thread");

			(async function () {
				invoicesData = await fetchInvoices;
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

	return `<div>${(function (__value) {
		if (is_promise(__value)) return `
    ${validate_component(Spinner, "Spinner").$$render($$result, {}, {}, {})}
  `;

		return (function () {
			return ``;
		})();
	})(fetchInvoices)}
  <div>${validate_component(DataTable, "Datatable").$$render(
		$$result,
		{
			title: "iTec's Collection of May 2020",
			rows: invoicesData,
			columns: columns$1,
			process: "local",
			columnToCustomize: "status",
			customizedTargetColor: {
				Late: "yellow",
				Due: "red",
				Paid: "green"
			}
		},
		{},
		{}
	)}</div></div>`;
});

/* src\routes\Collections.svelte generated by Svelte v3.23.0 */

const Collections = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	return `${validate_component(Router, "Router").$$render($$result, {}, {}, {
		default: () => `${validate_component(Link, "Link").$$render($$result, { to: "bww" }, {}, {})}
  ${validate_component(Link, "Link").$$render($$result, { to: "itec" }, {}, {})}
  ${validate_component(Link, "Link").$$render($$result, { to: "thread" }, {}, {})}

  ${validate_component(Route, "Route").$$render($$result, { path: "bww", component: Bww }, {}, {})}
  ${validate_component(Route, "Route").$$render($$result, { path: "itec", component: Itec }, {}, {})}
  ${validate_component(Route, "Route").$$render($$result, { path: "thread", component: Thread }, {}, {})}`
	})}`;
});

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
                data.status +
                "</button>"
            );
        },
        numeric: false,
        html: true
    },
    {
        label: "Status",
        field: "status",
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

const Orders = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	let fetchOrders;
	let ordersData;
	let isMounted;

	const fetchData = () => {
		if (isMounted) {
			fetchOrders = getData("http://localhost/doc-api/order/read");

			(async function () {
				ordersData = await fetchOrders;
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

	let $$settled;
	let $$rendered;

	do {
		$$settled = true;

		$$rendered = `${validate_component(Tailwindcss, "Tailwindcss").$$render($$result, {}, {}, {})}

<div>${(function (__value) {
			if (is_promise(__value)) return `
    ${validate_component(Spinner, "Spinner").$$render($$result, {}, {}, {})}
  `;

			return (function () {
				return `

  `;
			})();
		})(fetchOrders)}

  ${ `<div>${validate_component(DataTable, "Datatable").$$render(
				$$result,
				{
					title: "Orders",
					rows: ordersData,
					columns: columns$2,
					process: "local",
					columnToCustomize: "status",
					customizedTargetColor: {
						Pending: "yellow",
						Rush: "orange",
						Completed: "green",
						Overdue: "red"
					}
				},
				{},
				{
					default: () => `<button class="${"text-sm bg-gray-300 hover:bg-gray-400 text-gray-800\r\n          font-semibold shadow py-2 px-4 rounded"}">Add new design
        </button>`
				}
			)}</div>`
		}</div>
`;
	} while (!$$settled);

	return $$rendered;
});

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

const AllOrders = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	let fetchOrders;
	let ordersData;
	let isMounted;
	const perPage = [50, 1000, 3000, 5000, 7000];

	const fetchData = () => {
		if (isMounted) {
			fetchOrders = getData("http://localhost/doc-api/order/read/all");

			(async function () {
				ordersData = await fetchOrders;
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

	return `${(function (__value) {
		if (is_promise(__value)) return `
  <div class="${"flex flex-wrap absolute top-2 right-0"}"><div class="${"px-4 py-10 m-2"}">${validate_component(Circle2, "Circle2").$$render($$result, {}, {}, {})}</div></div>
`;

		return (function () {
			return `

`;
		})();
	})(fetchOrders)}
<div>${validate_component(DataTable, "Datatable").$$render(
		$$result,
		{
			rows: ordersData,
			title: "All Orders",
			columns: columns$3,
			process: "local",
			perPage
		},
		{},
		{}
	)}</div>`;
});

/* src\App.svelte generated by Svelte v3.23.0 */

const App = create_ssr_component(($$result, $$props, $$bindings, $$slots) => {
	let { url = "" } = $$props;
	if ($$props.url === void 0 && $$bindings.url && url !== void 0) $$bindings.url(url);

	return `${validate_component(Router, "Router").$$render($$result, { url }, {}, {
		default: () => `${validate_component(NavBar, "NavBar").$$render($$result, {}, {}, {})}

  <div>${validate_component(Route, "Route").$$render($$result, { path: "clients", component: Clients }, {}, {})}
    ${validate_component(Route, "Route").$$render(
			$$result,
			{
				path: "collections/*",
				component: Collections
			},
			{},
			{}
		)}
    ${validate_component(Route, "Route").$$render($$result, { path: "orders", component: Orders }, {}, {})}
    ${validate_component(Route, "Route").$$render($$result, { path: "/", component: Home }, {}, {})}
    ${validate_component(Route, "Route").$$render(
			$$result,
			{
				path: "/all-orders",
				component: AllOrders
			},
			{},
			{}
		)}</div>`
	})}`;
});

module.exports = App;
