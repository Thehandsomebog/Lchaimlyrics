// Private pages never initialize analytics. Keep access tokens out of URLs and logs.
(() => {
    const origin = 'https://lchaim-studio.djaker94.workers.dev';
    async function studioApi(path, payload) {
        if (!/^\/[a-z-]+$/.test(path)) throw new Error('Invalid service route.');
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), path === '/config' ? 5000 : 32000);
        try {
            const response = await fetch(origin + path, {
                method: payload == null ? 'GET' : 'POST',
                headers: payload == null ? {} : {'Content-Type':'application/json'},
                body: payload == null ? undefined : JSON.stringify(payload),
                credentials:'omit', cache:'no-store', redirect:'error', referrerPolicy:'no-referrer',
                signal:controller.signal
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Please try again later.');
            return data;
        } finally { clearTimeout(timer); }
    }
    studioApi.origin = origin;
    window.studioApi = studioApi;
})();
