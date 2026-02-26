"use strict";

var publicLeaderboard = void 0;

webclient.service('leaderboardService', ['$rootScope', 'meta', function($rootScope, meta) {
    var self = this;
    var scope = $rootScope.$new(true);

    if (isDebug) publicLeaderboard = this;

    var lastId = 0;
    var selectedEntry = new LeaderboardEntry(new NamedId(0, ''), 0, 0, 0, 0, 0, 0, 0, 0, 0);
    self.select = function(e) {
        selectedEntry = e;
        lastId = e.getId();
    };
    self.getSelectedEntry = function() {
        return selectedEntry;
    };

    var selectById = function selectById(id) {
        var board = self.getLeaderboard();
        var candidate = board.find(function(e) {
            return e.getId() === id;
        });
        if (!isUndefined(candidate)) {
            self.select(candidate);
        } else {
            selectedEntry = new LeaderboardEntry(new NamedId(0, ''), 0, 0, 0, 0, 0, 0, 0, 0, 0);
        }
    };

    var selectedType = RatingTypes.RATINGS_2P;
    self.selectType = function(t) {
        selectedType = t;
        selectById(lastId === 0 ? meta.getMyId() : lastId);
    };
    self.getSelectedType = function() {
        return selectedType;
    };

    var leaderboards = void 0;
    self.getLeaderboard = function() {
        if (leaderboards) {
            return leaderboards.get(selectedType);
        }
        return [];
    };

    scope.$on(Events.LEADERBOARD_RECEIVED, function(event, leaderboard) {
        leaderboards = leaderboard.leaderboards;
        selectById(meta.getMyId());
        $rootScope.safeApply();
    });
}]);