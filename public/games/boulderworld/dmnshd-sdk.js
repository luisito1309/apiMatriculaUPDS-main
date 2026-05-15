window.dmnshdGameSDK = {
    ready: function() { console.log("dmnshdGameSDK.ready() called"); },
    init: function() { 
        return Promise.resolve({ user: { tokens: 0 } }); 
    },
    achievement: {
        unlock: function(id) { console.log("Unlocked achievement:", id); }
    },
    inventory: {
        purchase: function(id) { return Promise.resolve({ success: true }); },
        get: function() { return Promise.resolve({ bells: [], music: [] }); },
        getCatalog: function() { return Promise.resolve([]); }
    },
    leaderboard: {
        postScore: function(id, score) { return Promise.resolve(); },
        get: function(id, opts) { return Promise.resolve([]); },
        getAroundMy: function(id, opts) { return Promise.resolve([]); }
    }
};
console.log("Mock dmnshdGameSDK loaded successfully.");
