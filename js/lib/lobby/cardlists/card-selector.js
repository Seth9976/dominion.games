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

webclient.component("cardSelector", {
    bindings: {
        memberCheck: "<",
        cardAdder: "<",
        showAll: "<"
    },
    controller: ["$scope", "$element", "cardService", "metaBroadcaster", "metaStudyService", function($scope, $element, cardService, metaBroadcaster, metaStudyService) {
        var self = this;

        var cardContainer = $element[0].getElementsByClassName("card-selector-cards")[0];
        self.cardStacks = {};
        var createNewStack = function createNewStack(cn) {
            var newStack = new AnonymousCardStack(metaStudyService.studyModel, cn, CardSizes.MINI);
            newStack.addFilter("intangible");
            newStack.addFilter("relative-position");
            self.cardStacks[cn] = newStack;
            newStack.render(cardContainer);
            newStack.view.canvas.style.cursor = "pointer";
            newStack.view.canvas.onmouseover = function() {
                return self.setHoveredCard(cn);
            };
            newStack.view.canvas.onclick = function() {
                return self.addCard(cn);
            };
        };

        self.hoveredCard = CardNames.BACK;
        self.displaySize = 2;
        self.cardSize = CardSizes.MINI;

        self.searchString = "";
        self.title = LANGUAGE.getLobbyTexts.SELECT_CARDS;
        self.cardAutofill = LANGUAGE.getLobbyTexts.SELECT_CARDS;

        self.activeExpansion = Expansions.BASE;
        var searchFilter = function searchFilter(query) {
            return function(card) {
                var alternativeWayLanguages = [ENGLISH, FRENCH, GERMAN, RUSSIAN];
                var cardName = LANGUAGE.getCardName[card.name].singular.toLowerCase();
                query = query.toLowerCase();
                if (cardName === query) return 1;

                var initials = cardName.split(" ").map(function(s) {
                    return s[0];
                }).reduce(function(a, b) {
                    return a + b;
                }, "");
                if (initials === query) return 2;

                if (card.isWay() && alternativeWayLanguages.includes(LANGUAGE)) {
                    var animalName = cardName.split(" ").slice(-1)[0];
                    if (animalName === query) return 3;
                    if (animalName.startsWith(query)) return 4;
                }
                if (cardName.startsWith(query)) return 4;

                if (query.length > 3 && cardName.includes(query)) return 5;
                return 0;
            };
        };
        var expansionFilter = function expansionFilter(card) {
            if (self.activeExpansion === null) return true;
            return card.expansion === self.activeExpansion;
        };
        var getCardObjects = function getCardObjects(query) {
            var cards = cardService.getCardObjects(self.showAll);
            cards.sort(cardNameSorter);
            if (query) {
                var queryMap = new Map();
                var _iteratorNormalCompletion = true;
                var _didIteratorError = false;
                var _iteratorError = undefined;

                try {
                    for (var _iterator = cards[Symbol.iterator](), _step; !(_iteratorNormalCompletion = (_step = _iterator.next()).done); _iteratorNormalCompletion = true) {
                        var card = _step.value;

                        var queryLevel = searchFilter(query)(card);
                        if (queryLevel > 0 && queryLevel) queryMap.set(card, queryLevel);
                    }
                } catch (err) {
                    _didIteratorError = true;
                    _iteratorError = err;
                } finally {
                    try {
                        if (!_iteratorNormalCompletion && _iterator.return) {
                            _iterator.return();
                        }
                    } finally {
                        if (_didIteratorError) {
                            throw _iteratorError;
                        }
                    }
                }

                cards = [].concat(_toConsumableArray(queryMap.keys()));
                cards.sort(function(a, b) {
                    return queryMap.get(a) - queryMap.get(b);
                });
                return cards;
            } else {
                return cards.filter(expansionFilter);
            }
        };

        self.objectCount = 100;

        self.update = function() {
            self.searchObjects = self.rawSearchObjects.slice(0, self.objectCount);
            var _iteratorNormalCompletion2 = true;
            var _didIteratorError2 = false;
            var _iteratorError2 = undefined;

            try {
                for (var _iterator2 = Object.values(self.cardStacks)[Symbol.iterator](), _step2; !(_iteratorNormalCompletion2 = (_step2 = _iterator2.next()).done); _iteratorNormalCompletion2 = true) {
                    var cardStack = _step2.value;

                    cardStack.addFilter("intangible");
                }
            } catch (err) {
                _didIteratorError2 = true;
                _iteratorError2 = err;
            } finally {
                try {
                    if (!_iteratorNormalCompletion2 && _iterator2.return) {
                        _iterator2.return();
                    }
                } finally {
                    if (_didIteratorError2) {
                        throw _iteratorError2;
                    }
                }
            }

            var vh = window.innerHeight / 100;
            var vw = window.innerWidth / 100;
            var vm = Math.min(vh, 0.5 * vw);
            self.searchObjects.forEach(function(cardName, index) {
                if (!(cardName in self.cardStacks)) createNewStack(cardName);
                var cardStack = self.cardStacks[cardName];
                cardStack.removeFilter("intangible");
                cardStack.cardSize = self.cardSize;
                cardStack.view.canvas.style.order = index;

                switch (self.displaySize) {
                    case 1:
                        cardStack.view.reposition(0, 0, 14.4 * vm, 2.62 * vm);
                        break;
                    case 2:
                        if (cardName.isLandscape()) cardStack.view.reposition(0, 0, 21.5 * vm, 13.5 * vm);
                        else cardStack.view.reposition(0, 0, 14.4 * vm, 13.5 * vm);
                        break;
                    case 3:
                        if (cardName.isLandscape()) cardStack.view.reposition(0, 0, 23.7 * vm, 14.4 * vm);
                        else cardStack.view.reposition(0, 0, 14.4 * vm, 23.7 * vm);
                        break;
                    case 4:
                        if (cardName.isLandscape()) cardStack.view.reposition(0, 0, 45 * vm, 28.6 * vm);
                        else cardStack.view.reposition(0, 0, 20 * vm, 31.6 * vm);
                        break;
                }
                if (self.memberCheck(cardName)) cardStack.addFilter("disabled");
                else cardStack.removeFilter("disabled");
                cardStack.view.redrawAll();
                cardStack.view.canvas.style.cursor = "pointer";
            });
        };

        self.updateSearchString = function() {
            self.objectCount = 100;
            self.rawSearchObjects = getCardObjects(self.searchString);
            self.update();
        };
        self.updateSearchString();

        self.onSetSize = function() {
            self.displaySize = parseInt(self.displaySize);
            if (self.displaySize == 1) self.cardSize = CardSizes.MICRO;
            else if (self.displaySize == 2) self.cardSize = CardSizes.MINI;
            else self.cardSize = CardSizes.FULL;
            self.update();
        };

        self.addSearchedCard = function(e) {
            if (e.which === 13) {
                if (self.searchString) {
                    var queries = self.searchString.split(",").map(function(s) {
                        return s.replace(/^\s+|\s+$/g, "");
                    });
                    var cardsToAdd = [];
                    queries.forEach(function(q) {
                        var candidates = getCardObjects(q);
                        var exact = candidates.find(function(c) {
                            return c.name.toLowerCase() === q.toLowerCase();
                        });
                        if (isUndefined(exact)) {
                            if (candidates.length > 0) {
                                cardsToAdd.push(candidates[0]);
                            }
                        } else {
                            cardsToAdd.push(exact);
                        }
                    });
                    cardsToAdd.forEach(self.cardAdder);
                    self.searchString = "";
                    self.updateSearchString();
                }
            }
        };

        self.addCard = function(c) {
            self.cardAdder(c);
            self.searchString = "";
            self.updateSearchString();
        };

        self.expansions = Object.values(Expansions).filter(function(e) {
            return !DISABLED_EXPANSIONS.includes(e);
        });
        self.getExpansionName = function(expansion) {
            return LANGUAGE.getExpansionName[expansion];
        };
        self.getExpansionIcon = function(expansion) {
            return expansion.getExpansionSymbolURL(true);
        };
        self.setExpansion = function(e) {
            if (self.activeExpansion === e) self.activeExpansion = null;
            else self.activeExpansion = e;
            self.updateSearchString();
        };

        self.studyRequest = function(card) {
            metaBroadcaster.send(Events.CARD_STUDY_REQUEST, card);
        };

        self.setHoveredCard = function(card) {
            if (self.hoveredCard === card) return;
            self.hoveredCard = card;
            self.hoveredCardIsLandscape = card.isLandscape();
            safeDigest($scope);
        };
        self.hoveredCardIsLandscape = false;

        $scope.$watch("$ctrl.showAll", self.updateSearchString);
        self.cardSizes = Object.values(CardSizes);

        cardContainer.onscroll = function(e) {
            if (cardContainer.scrollTop + cardContainer.clientHeight > cardContainer.scrollHeight - cardContainer.clientHeight / 3) {
                if (self.objectCount < self.rawSearchObjects.length) {
                    self.objectCount += 10;
                    self.objectCount = Math.min(self.rawSearchObjects.length, self.objectCount);
                    self.update();
                }
            }
        };
    }],
    template: "\n            <div class=\"cardlist-display-row\">\n                <div class=\"card-selector-size-input-container\">\n                    <div class=\"card-selector-size-label\">\n                        <img src=\"images/elements/cardlist-icon-micro.png\">\n                        <img src=\"images/elements/cardlist-icon-mini.png\">\n                        <img src=\"images/elements/cardlist-icon-full.png\">\n                        <img src=\"images/elements/cardlist-icon-large.png\">\n                    </div>\n                    <input\n                      class=\"card-selector-size-input\"\n                      type=\"range\"\n                      min=\"1\"\n                      max=\"4\"\n                      ng-model=\"$ctrl.displaySize\"\n                      ng-change=\"$ctrl.onSetSize()\">\n                    </input>\n                </div>\n                <input\n                  type=\"text\"\n                  class=\"card-selector-input\"\n                  ng-model=\"$ctrl.searchString\"\n                  ng-change=\"$ctrl.updateSearchString()\"\n                  ng-keypress=\"$ctrl.addSearchedCard($event)\"\n                  placeholder=\"{{$ctrl.cardAutofill}}\">\n                </input>\n            </div>\n            <div class=\"cardlist-selector-content cardlist-display-row\">\n                <div class=\"cardlist-filter-column\">\n                    <div class=\"cardlist-filter-buttons\">\n                        <div class=\"cardlist-selector-expansions\">\n                            <div\n                              class=\"cardlist-selector-expansion\"\n                              ng-repeat=\"e in $ctrl.expansions\"\n                              ng-class=\"{active: e === $ctrl.activeExpansion}\"\n                              ng-style=\"{order: e.displayOrder}\"\n                              ng-click=\"$ctrl.setExpansion(e)\">\n                                <img class=\"cardlist-set-icon\" ng-src=\"{{$ctrl.getExpansionIcon(e)}}\" />\n                                {{$ctrl.getExpansionName(e)}}\n                            </div>\n                        </div>\n                    </div>\n                </div>\n                <div class=\"card-selector-cards\" when-ready=\"$ctrl.onLoad()\"></div>\n                <div class=\"card-selector-preview\">\n                    <anonymous-card ng-if=\"!$ctrl.hoveredCardIsLandscape\" card-name=\"$ctrl.hoveredCard\" card-size=\"$ctrl.cardSizes[2]\"></anonymous-card>\n                    <anonymous-card ng-if=\"!$ctrl.hoveredCardIsLandscape\" card-name=\"$ctrl.hoveredCard\" card-size=\"$ctrl.cardSizes[1]\"></anonymous-card>\n                    <anonymous-card ng-if=\"!$ctrl.hoveredCardIsLandscape\" card-name=\"$ctrl.hoveredCard\" card-size=\"$ctrl.cardSizes[0]\"></anonymous-card>\n                    <anonymous-card class=\"landscape\" ng-if=\"$ctrl.hoveredCardIsLandscape\" card-name=\"$ctrl.hoveredCard\" card-size=\"$ctrl.cardSizes[0]\"></anonymous-card>\n                </div>\n            </div>\n        "
});