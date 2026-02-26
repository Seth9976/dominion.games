"use strict";

var REQUIRED_RATING_RANGE = 5;
var publicAutomatch = void 0;

webclient.service('automatch', ['$rootScope', '$timeout', 'serverMessenger', 'preferences', 'cardService', function($rootScope, $timeout, serverMessenger, preferences, cardService) {
    var self = this;
    var scope = $rootScope.$new(true);
    var matchingCriteria = preferences.getUserPrefValue(UserPrefIds.MATCHING_CRITERIA);
    var automatchProgress = new AutomatchProgress(false, 0, 0, 0, 0, 0, 10, 2, 0, 50, 50, []);
    var restartSearchTimeout = null;
    var isWaitingToRestartSearch = false;

    if (isDebug) publicAutomatch = self;

    self.syncMatchCriteria = function() {
        var send = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : true;

        self.searchesBot = matchingCriteria.searchesBot;
        self.searchesHuman = matchingCriteria.searchesHuman;
        self.maxRatingDifference = matchingCriteria.maxRatingDifference;
        self.minRatingDifference = matchingCriteria.minRatingDifference;
        self.cardPoolLevel = preferences.getUserPrefValue(UserPrefIds.CARD_POOL_LEVEL);
        self.minCardPoolLevel = preferences.getUserPrefValue(UserPrefIds.MIN_CARD_POOL_LEVEL);
        self.matchingCriteria = matchingCriteria;
        self.automatchPreferences = matchingCriteria.automatchPreferences;
        self.timerPreference = matchingCriteria.timerPreference;
        self.timeInQueue = matchingCriteria.timeInQueue;
        if (send) preferences.setUserPrefValue(UserPrefIds.MATCHING_CRITERIA, matchingCriteria);
    };
    self.syncMatchCriteria();

    self.getLevel2P = function() {
        return automatchProgress.myLevel2P;
    };
    self.getLevel3P = function() {
        return automatchProgress.myLevel3P;
    };
    self.getLevel2PBlitz = function() {
        return automatchProgress.myLevel2PBlitz;
    };
    self.getLevel3PBlitz = function() {
        return automatchProgress.myLevel3PBlitz;
    };

    self.iAmSearching = function() {
        return automatchProgress.iAmSearching || isWaitingToRestartSearch;
    };

    self.getAutomatchCandidates = function() {
        if (automatchProgress.feedback.length === 0) {
            return getPhrase(Phrases.NOBODY_ELSE_IN_QUEUE);
        } else {
            return automatchProgress.feedback.map(function(n) {
                return n.name;
            }).join(", ");
        }
    };

    self.toggleAutomatchPreference = function(automatchQuestion) {
        matchingCriteria.toggle(automatchQuestion);
        self.syncCriteria();
    };

    self.toggleTimerOption = function(option) {
        matchingCriteria.toggleTimerOption(option);
        self.syncCriteria();
    };

    self.updateMaxRatingDifference = function() {
        var newValue = parseInt(self.maxRatingDifference);
        if (newValue >= -100 && newValue <= 100) {
            matchingCriteria.maxRatingDifference = newValue;
            matchingCriteria.minRatingDifference = Math.min(matchingCriteria.minRatingDifference, matchingCriteria.maxRatingDifference - REQUIRED_RATING_RANGE);
            self.syncCriteria();
        }
    };

    self.changeMaxRating = function(shift) {
        var postShift = self.maxRatingDifference + shift;
        if (postShift < 100 && postShift > -100) {
            self.maxRatingDifference += shift;
            self.updateMaxRatingDifference();
        }
    };

    self.updateMinRatingDifference = function() {
        var newValue = parseInt(self.minRatingDifference);
        if (newValue >= -100 && newValue <= 100) {
            matchingCriteria.minRatingDifference = newValue;
            matchingCriteria.maxRatingDifference = Math.max(matchingCriteria.maxRatingDifference, matchingCriteria.minRatingDifference + REQUIRED_RATING_RANGE);
            self.syncCriteria();
        }
    };

    self.changeMinRating = function(shift) {
        var postShift = self.minRatingDifference + shift;
        if (postShift < 100 && postShift > -100) {
            self.minRatingDifference += shift;
            self.updateMinRatingDifference();
        }
    };

    self.changeCardPoolLevel = function(shift) {
        var postShift = parseInt(self.cardPoolLevel) + shift;
        if (postShift <= 10 && postShift > 0) {
            self.cardPoolLevel += shift;
            self.updateCardPoolLevel();
        }
    };

    self.updateCardPoolLevel = function() {
        var newLevel = parseInt(self.cardPoolLevel);
        if (newLevel >= 1 && newLevel <= 10) {
            preferences.setUserPrefValue(UserPrefIds.CARD_POOL_LEVEL, newLevel);
            if (newLevel < self.minCardPoolLevel) {
                self.minCardPoolLevel = newLevel;
                self.updateMinCardPoolLevel();
            }
            restartSearch();
        }
    };

    self.changeMinCardPoolLevel = function(shift) {
        var postShift = parseInt(self.minCardPoolLevel) + shift;
        if (postShift <= 10 && postShift > 0) {
            self.minCardPoolLevel += shift;
            self.updateMinCardPoolLevel();
        }
    };

    self.maxMinCardPoolLevel = function() {
        var ownedLevel = cardService.ownership.maxOwnedLevel();
        if (ownedLevel <= 1) return 5;
        if (ownedLevel >= 5) return 10;
        return ownedLevel + 5;
    };

    self.waitingForSubscriber = function() {
        var ownedLevel = cardService.ownership.maxOwnedLevel();
        return self.minCardPoolLevel > ownedLevel;
    };

    self.updateMinCardPoolLevel = function() {
        var newMinLevel = parseInt(self.minCardPoolLevel);
        if (newMinLevel >= 1 && newMinLevel <= self.maxMinCardPoolLevel()) {
            preferences.setUserPrefValue(UserPrefIds.MIN_CARD_POOL_LEVEL, newMinLevel);
            if (newMinLevel > self.cardPoolLevel) {
                self.cardPoolLevel = newMinLevel;
                self.updateCardPoolLevel();
            }
            restartSearch();
        }
    };

    self.searchNow = function() {
        serverMessenger.requestAutomatch(matchingCriteria);
    };

    self.botMatch = function(numberOfBots) {
        var previews = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : false;

        var require = previews ? MATCHING_PREFERENCE.REQUIRE : MATCHING_PREFERENCE.REJECT;
        matchingCriteria.automatchPreferences.set(AUTOMATCH_QUESTION.PREVIEW_GAME, require);
        serverMessenger.requestAutomatch(new MatchingCriteria(numberOfBots, false, 10, -10, matchingCriteria.automatchPreferences, matchingCriteria.timerPreference));
    };

    self.cancel = function() {
        var stopped = new MatchingCriteria(0, false, 0, 0, matchingCriteria.automatchPreferences, matchingCriteria.timerPreference);
        serverMessenger.requestAutomatch(stopped);
    };

    self.getSearchingCountsWith = function(automatchQuestion) {
        return automatchProgress.searchingWith[automatchQuestion];
    };
    self.getSearchingCountsWithout = function(automatchQuestion) {
        return automatchProgress.searchingWithout[automatchQuestion];
    };

    function sendNewCriteria(newCriteria) {
        matchingCriteria = newCriteria;
        self.syncMatchCriteria();
        serverMessenger.requestAutomatch(matchingCriteria);
    }

    function restartSearch() {
        if (automatchProgress.iAmSearching) {
            if (restartSearchTimeout) {
                $timeout.cancel(restartSearchTimeout);
                restartSearchTimeout = null;
            }

            isWaitingToRestartSearch = true;

            self.cancel();

            restartSearchTimeout = $timeout(function() {
                serverMessenger.requestAutomatch(matchingCriteria);
                restartSearchTimeout = null;
            }, 200);
        }
    }

    self.syncCriteria = function() {
        self.syncMatchCriteria();
        restartSearch();
    };

    scope.$on(Events.AUTOMATCH_STATUS, function(e, status) {
        automatchProgress = status.automatchProgress;
        self.showPreviewQueue = status.showPreviewQueue;
        self.daysOfSubscription = status.daysOfSubscription;
        self.syncMatchCriteria(false);

        if (isWaitingToRestartSearch) {
            if (automatchProgress.iAmSearching) {
                isWaitingToRestartSearch = false;
            } else if (!restartSearchTimeout) {
                isWaitingToRestartSearch = false;
            }
        }

        $rootScope.safeApply();
    });

    scope.$on(Events.AUTOMATCH_FOUND, function() {
        if (restartSearchTimeout) {
            $timeout.cancel(restartSearchTimeout);
            restartSearchTimeout = null;
        }
        isWaitingToRestartSearch = false;
    });

    scope.$on(Events.TAB_CLICKED, function() {
        $rootScope.safeApply();
    });
}]);