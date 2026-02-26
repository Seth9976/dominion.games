"use strict";

webclient.component("leaderboard", {
    controller: ['leaderboardService', function(leaderboardService) {
        var self = this;
        self.selectedEntry = "";

        self.getTitleText = function() {
            return getPhrase(Phrases.LEADERBOARD);
        };
        self.getLastUpdatedText = function() {
            return getPhrase(Phrases.LAST_UPDATED) + ': ' + leaderboardService.getLastUpdatedString();
        };
        self.getLeaderboard = function() {
            return leaderboardService.getLeaderboard();
        };
        self.getRankText = function() {
            return getPhrase(Phrases.RANK);
        };
        self.getNameText = function() {
            return getPhrase(Phrases.NAME);
        };
        self.getRatingText = function() {
            return getPhrase(Phrases.RATING);
        };
        self.getLevelText = function() {
            return getPhrase(Phrases.LEVEL);
        };
        self.getTrendText = function() {
            return getPhrase(Phrases.TREND);
        };
        self.getGlicko2Text = function() {
            return getPhrase(Phrases.GLICKO2);
        };
        self.getImplementationText = function() {
            return getPhrase(Phrases.IMPLEMENTATION);
        };
        self.get2PText = function() {
            return getPhrase(Phrases.TWO_PLAYERS);
        };
        self.get34PText = function() {
            return getPhrase(Phrases.THREE_FOUR_PLAYERS);
        };
        self.getStandardText = function() {
            return getPhrase(Phrases.STANDARD);
        };
        self.getFastText = function() {
            return getPhrase(Phrases.FAST);
        };

        self.isSelected = function(t) {
            return leaderboardService.getSelectedType() === t;
        };

        self.isTwoPlayer = function() {
            return self.isSelected(RatingTypes.RATINGS_2P) || self.isSelected(RatingTypes.RATINGS_2P_BLITZ);
        };
        self.isThreePlayer = function() {
            return self.isSelected(RatingTypes.RATINGS_34P) || self.isSelected(RatingTypes.RATINGS_34P_BLITZ);
        };
        self.isStandard = function() {
            return self.isSelected(RatingTypes.RATINGS_2P) || self.isSelected(RatingTypes.RATINGS_34P);
        };
        self.isFast = function() {
            return self.isSelected(RatingTypes.RATINGS_2P_BLITZ) || self.isSelected(RatingTypes.RATINGS_34P_BLITZ);
        };

        self.setTwoPlayer = function() {
            return leaderboardService.selectType(self.isFast() ? RatingTypes.RATINGS_2P_BLITZ : RatingTypes.RATINGS_2P);
        };
        self.setThreePlayer = function() {
            return leaderboardService.selectType(self.isFast() ? RatingTypes.RATINGS_34P_BLITZ : RatingTypes.RATINGS_34P);
        };
        self.setStandard = function() {
            return leaderboardService.selectType(self.isThreePlayer() ? RatingTypes.RATINGS_34P : RatingTypes.RATINGS_2P);
        };
        self.setBlitz = function() {
            return leaderboardService.selectType(self.isThreePlayer() ? RatingTypes.RATINGS_34P_BLITZ : RatingTypes.RATINGS_2P_BLITZ);
        };

        self.select = function(e) {
            return leaderboardService.select(e);
        };
        self.getSelectedEntry = function() {
            return leaderboardService.getSelectedEntry();
        };
    }],
    template: "\n            <div class=\"leaderboard-page unselectable\">\n                <div class=\"user-pref-button-row\" ng-show=\"!$ctrl.replayService.shouldShowReplayWindow()\">\n                    <button \n                      class=\"leaderboard-button oval-button\"\n                      ng-click=\"$ctrl.setStandard()\"\n                      ng-class=\"{active: $ctrl.isStandard()}\">{{$ctrl.getStandardText()}}</button>\n                    <button \n                      class=\"leaderboard-button oval-button group-end\"\n                      ng-click=\"$ctrl.setBlitz()\"\n                      ng-class=\"{active: $ctrl.isFast()}\">{{$ctrl.getFastText()}}</button>\n                    <button\n                      class=\"leaderboard-button oval-button group-start\"\n                      ng-click=\"$ctrl.setTwoPlayer()\"\n                      ng-class=\"{active: $ctrl.isTwoPlayer()}\">{{$ctrl.get2PText()}}</button>\n                    <button\n                      class=\"leaderboard-button oval-button\"\n                      ng-click=\"$ctrl.setThreePlayer()\"\n                      ng-class=\"{active: $ctrl.isThreePlayer()}\">{{$ctrl.get34PText()}}</button>\n                </div>\n                <div when-ready=\"$ctrl.hasLoadedTable()\" wait-for-interpolation=\"true\">\n                    <div class=\"leaderboard-details\">\n                        <rating-details></rating-details>\n                    </div>\n                    <div class=\"leaderboard-page-table-container\">\n                        <div class=\"leaderboard-header\">\n                            <div class=\"header-cell align-center\">{{::$ctrl.getRankText()}}</div>\n                            <div class=\"header-cell align-left\">{{::$ctrl.getNameText()}}</div>\n                            <div class=\"header-cell align-left\">{{::$ctrl.getLevelText()}}</div>\n                        </div>\n                        <div class=\"leaderboard-container\">\n                            <div class=\"leaderboard-row\"\n                              ng-repeat=\"entry in $ctrl.getLeaderboard()\"\n                              ng-click=\"$ctrl.select(entry)\"\n                              ng-class=\"{selected: entry == $ctrl.getSelectedEntry()}\">\n                                <div class=\"leaderboard-rank\">{{entry.rank}}</div>\n                                <div class=\"leaderboard-name\">{{entry.getName()}}</div>\n                                <div class=\"leaderboard-level\">{{entry.level}}</div>\n                                <div class=\"rating-change align-left\"><trend-element change=\"entry.levelChange\"></trend-element></div>\n                            </div>\n                        </div>\n                    </div>\n                    <div class=\"rating-explanation\">\n                        <a href=\"#\" onclick='window.open(\"http://forum.shuffleit.nl/index.php?topic=1679.msg5891#msg5891\");return false;' class=\"rating-explain-string copper-button unselectable\">{{::$ctrl.getImplementationText()}}</a>\n                        <a href=\"#\" onclick='window.open(\"http://www.glicko.net/glicko/glicko2.pdf\");return false;' class=\"rating-explain-string copper-button unselectable\">{{::$ctrl.getGlicko2Text()}}</a>\n                    </div>\n                </div>\n            </div>         \n            "
});