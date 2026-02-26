"use strict";

function _toConsumableArray(arr) {
    if (Array.isArray(arr)) {
        for (var i = 0, arr2 = Array(arr.length); i < arr.length; i++) {
            arr2[i] = arr[i];
        }
        return arr2;
    } else {
        return Array.from(arr);
    }
}

var SCORE_MARGIN = 24;
var SCORE_PART_HEIGHT = 32;

webclient.component('scoreContent', {
    bindings: {
        "result": "<"
    },
    template: "\n    <div class=\"fieldset-div score-fieldset\">\n        <div class=\"fieldset-title\">\n            <div class=\"score-content-title\">{{$ctrl.name}}</div>\n        </div>\n        <div \n          class=\"score-friend-icons\"\n          ng-if=\"$ctrl.isOtherPerson\">\n            <div\n                class=\"table-friend-icon\"\n                ng-click=\"$ctrl.friend()\"\n                ng-class=\"{following: $ctrl.isFollowing(),\n                           followed: $ctrl.isFollowed()}\"\n                ng-mouseover=\"$ctrl.showTooltip($ctrl.tooltips['FRIEND'])\"\n                ng-mouseleave=\"$ctrl.hideTooltip()\">\n            </div>\n            <div\n                class=\"table-blacklist-icon\"\n                ng-click=\"$ctrl.blacklist()\"\n                ng-class=\"{active: $ctrl.isBlacklisted()}\"\n                ng-mouseover=\"$ctrl.showTooltip($ctrl.tooltips['BLACKLIST'])\"\n                ng-mouseleave=\"$ctrl.hideTooltip()\">\n            </div>\n        </div>\n        <div class=\"score-fieldset-content\">\n            <div class=\"score-breakdown\">\n                <div class=\"score-breakdown-part{{$ctrl.getLandscapeClass(part)}}{{$ctrl.getChipsClass(part)}}\" ng-repeat=\"part in $ctrl.result.score.parts\">\n                    <div class=\"score-breakdown-card-container\">\n                        <anonymous-card class=\"score-breakdown-card\" card-name=\"part.cardName\" card-size=\"$ctrl.cardSizeMicro\" counter=\"$ctrl.normalize(part.frequency)\"></anonymous-card>\n                    </div>\n                    <div class=\"score-vp-label chips-vp-label\" ng-if=\"$ctrl.isChips(part)\"></div>\n                    <div class=\"user-pref-separator\"></div>\n                    <vp-amount-icon class=\"score-vp-label\" amount=\"$ctrl.getVP(part)\"></vp-amount-icon>\n                    <br>\n                    <div class=\"score-breakdown-explanation\">\n                        <div style=\"z-index:{{$index}};\" class=\"score-explanation-card-container\" ng-repeat=\"card in $ctrl.getExplanationCards(part)\">\n                            <anonymous-card class=\"score-explanation-card\" card-size=\"$ctrl.cardSizeFull\" card-name=\"card.cardName\" counter=\"card.frequency\"></anonymous-card>\n                        </div>\n                    </div>\n                </div>\n            </div>\n            <div class=\"deck-list\">\n                <div class=\"deck-list-part\" style=\"z-index:{{$index}};\" ng-repeat=\"cardFreq in $ctrl.result.cardNames\">\n                    <div class=\"score-breakdown-card-container\">\n                        <anonymous-card class=\"score-breakdown-card\" card-size=\"$ctrl.cardSizeMicro\" card-name=\"cardFreq.cardName\" counter=\"cardFreq.frequency\"></anonymous-card>\n                    </div>\n                </div>\n            </div>\n        </div>\n    </div>",
    controller: ['$scope', '$element', 'uiGridConstants', 'game', 'meta', 'serverMessenger', 'tableService', 'relations', function($scope, $element, uiGridConstants, game, meta, serverMessenger, tableService, relations) {
        var self = this;

        self.name = meta.playerNames[self.result.playerId];
        self.rank = self.result.rank;
        self.result.cardNames.sort(function(a, b) {
            return cardNameSorter(a.cardName, b.cardName);
        });

        self.isOtherPerson = meta.getMyId() !== self.result.playerId && !tableService.isBot(self.result.playerId);
        self.isBlacklisted = function() {
            return relations.isBlacklisted(self.result.playerId);
        };
        self.isFollowing = function() {
            return relations.isFollowing(self.result.playerId);
        };
        self.isFollowed = function() {
            return relations.isFollowed(self.result.playerId);
        };
        var friendText = function friendText() {
            return self.isFollowing() ? LANGUAGE.getPhrase[Phrases.UNFRIEND] : LANGUAGE.getPhrase[Phrases.BEFRIEND_USER];
        };
        var blacklistText = function blacklistText() {
            return self.isBlacklisted() ? LANGUAGE.getPhrase[Phrases.UNBLACKLIST] : LANGUAGE.getPhrase[Phrases.BLACKLIST_USER];
        };

        self.friend = function() {
            if (self.isFollowing()) {
                relations.unFollow(self.name);
            } else {
                relations.addFriend(self.name);
            }
        };
        self.blacklist = function() {
            if (self.isBlacklisted()) {
                relations.removeFromBlacklist(self.name);
            } else {
                relations.addToBlacklist(self.name);
            }
        };

        self.showTooltip = function(tooltip) {
            return showTooltip($element, tooltip);
        };
        self.hideTooltip = hideTooltip;
        self.tooltips = {
            FRIEND: new Tooltip(".table-friend-icon", undefined, friendText),
            BLACKLIST: new Tooltip(".table-blacklist-icon", undefined, blacklistText)
        };

        self.partIsLandscape = function(part) {
            return part.cardName.isLandscape();
        };
        self.getFrequency = function(part) {
            return part.cardName.isLandscape() ? 1 : part.frequency;
        };
        self.normalize = function(count) {
            return count > 0 ? count : -1;
        };
        self.getWidth = function(i, part) {
            if (part.cardName.isLandscape()) {
                return 10.5;
            } else if (i === part.frequency - 1) {
                return 7.5;
            } else {
                var b = 10 / (i + 10);
                return b * b;
            }
        };
        self.getLandscapeClass = function(part) {
            return part.cardName.isLandscape() ? " landscape-part" : "";
        };
        self.isChips = function(part) {
            return part.cardName === CardNames.BACK;
        };
        self.getChipsClass = function(part) {
            return self.isChips(part) ? " chips-part" : "";
        };
        self.cardSizeMicro = CardSizes.MICRO;
        self.cardSizeFull = CardSizes.FULL;

        var explanationCards = new Map();

        var populateExplanationCards = function populateExplanationCards(part) {
            var output = [];
            var lastReceivedNumber = 1;
            part.explanation.logArguments.forEach(function(argument) {
                switch (getByOrdinal(LogArgumentParsers, argument.type)) {
                    case LogArgumentParsers.CARD:
                        output.push(argument.argument);
                        break;
                    case LogArgumentParsers.CARD_NAMES:
                        output.push.apply(output, _toConsumableArray(argument.argument));
                        break;
                    case LogArgumentParsers.SINGULAR_CARD:
                        output.push(new CardFrequency(argument.argument, lastReceivedNumber));
                        break;
                    case LogArgumentParsers.NUMBER:
                        lastReceivedNumber = argument.argument;
                        break;
                    default:
                        console.log(argument, getByOrdinal(LogArgumentParsers, argument.type));
                }
            });
            explanationCards.set(part, output);
        };
        self.result.score.parts.forEach(populateExplanationCards);
        self.getExplanationCards = function(part) {
            return explanationCards.get(part);
        };
        self.getTurnPhrase = function() {
            return LANGUAGE.getPhrase[Phrases.TURNS];
        };
        self.shouldShowResign = self.result.resignIndex > -1;

        self.getVP = function(part) {
            return self.isChips(part) ? part.frequency : part.points;
        };
    }]
});