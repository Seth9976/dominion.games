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

var searchFilter = function searchFilter(query) {
    var recurse = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : true;
    return function(card) {
        if (isUndefined(card)) return 0;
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

        if (recurse) {
            var assocResults = getCardNameAssociations(card).map(function(assoc) {
                return searchFilter(query, false)(assoc);
            }).filter(function(r) {
                return r > 0;
            });

            if (assocResults.length > 0) return assocResults.reduce(function(a, b) {
                return Math.min(a, b);
            }, 99) + 5;
        }
        return 0;
    };
};

webclient.component("tableCardSelector", {
    controller: ["$scope", "$element", "metaStudyService", "tableService", "cardService", "kingdomService", "metaBroadcaster", function($scope, $element, metaStudyService, tableService, cardService, kingdomService, metaBroadcaster) {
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
            newStack.view.canvas.onclick = function() {
                return cn.isLandscape() ? self.addLandscape(cn) : self.addCard(cn);
            };
        };

        self.searchString = "";
        self.title = LANGUAGE.getLobbyTexts.SELECT_CARDS;
        self.cardAutofill = LANGUAGE.getLobbyTexts.ADD_CARDS_AUTOCOMPLETE;
        self.getFullTitle = function() {
            return self.title + (kingdomService.selectionMode === CardNames.BACK ? "" : ": " + LANGUAGE.getCardName[kingdomService.selectionMode].singular);
        };

        self.backCard = CardNames.BACK;
        self.activeExpansion = Expansions.BASE;
        self.cardCantGoInKingdom = kingdomService.cardCantGoInKingdom;

        var modeFilter = function modeFilter(card) {
            switch (kingdomService.selectionMode) {
                case CardNames.BACK:
                case CardNames.DRUID:
                    return true;
                case CardNames.YOUNG_WITCH:
                    return kingdomService.allowedBaneSelection(card);
                case CardNames.FERRYMAN:
                    return kingdomService.allowedFerrymanSelection(card);
                case CardNames.RIVERBOAT:
                    return kingdomService.allowedRiverboatSelection(card);
                case CardNames.WAY_OF_THE_MOUSE:
                    return kingdomService.allowedMouseToySelection(card);
                case CardNames.OBELISK:
                    return kingdomService.allowedObeliskSelection(card);
                default:
                    if (kingdomService.selectionMode.isTrait()) return kingdomService.allowedTraitSelection(card);
            }
        };

        var cardSets = new Map();
        cardSets.set(CardNames.YOUNG_WITCH, cardService.ownedCardObjects.filter(kingdomService.allowedBaneSelection));
        cardSets.set(CardNames.FERRYMAN, cardService.ownedCardObjects.filter(kingdomService.allowedFerrymanSelection));
        cardSets.set(CardNames.RIVERBOAT, cardService.ownedCardObjects); //filtering for $5 **pile** cost misses Allies split piles with low pile cost but containing $5 cards
        cardSets.set(CardNames.WAY_OF_THE_MOUSE, cardService.ownedCardObjects.filter(kingdomService.allowedMouseToySelection));
        cardSets.set(CardNames.DRUID, cardService.ownedBoons);
        cardSets.set(CardNames.OBELISK, cardService.ownedCardObjects.filter(kingdomService.allowedObeliskSelection).concat(CardNames.RUIN_PILE));
        var asPileModes = [CardNames.YOUNG_WITCH, CardNames.FERRYMAN, CardNames.OBELISK];

        var checkDeprecated = function checkDeprecated(card) {
            return card.expansion !== Expansions.DEPRECATED || self.activeExpansion === Expansions.DEPRECATED;
        };

        var expansionFilter = function expansionFilter(card) {
            if (self.activeExpansion === null) {
                if (self.activeLevel > -1) {
                    return CardPoolLevels[self.activeLevel].cards.includes(card);
                } else {
                    return true;
                }
            }
            return card.expansion === self.activeExpansion;
        };
        var getCardObjects = function getCardObjects(query) {
            var cardOverride = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : null;

            var cards = cardOverride === null ? cardService.ownedCardObjects.sort(LANGUAGE.getEnvironment.cardComparator) : cardOverride;
            if (!kingdomService.asPile()) cards = cards.flatMap(function(card) {
                return kingdomService.pileToCards(card);
            });
            cards = cards.filter(modeFilter);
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
                cards = cards.filter(expansionFilter);
                cards.sort(cardNameSorter);
                return cards; //.filter(checkDeprecated);
            }
        };

        self.objectCount = 100;
        self.showIndex = 0;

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
                cardStack.view.canvas.style.order = index + 2;

                if (cardName.isLandscape()) cardStack.view.reposition(0, 0, 21.5 * vm, 13.5 * vm);
                else cardStack.view.reposition(0, 0, 14.4 * vm, 13.5 * vm);

                if (self.cardCantGoInKingdom(cardName)) cardStack.addFilter("disabled");
                else cardStack.removeFilter("disabled");
                cardStack.view.redrawAll();
                cardStack.view.canvas.style.cursor = "pointer";
            });
        };

        self.updateSearchString = function() {
            self.objectCount = 100;
            var override = cardSets.has(kingdomService.selectionMode) ? cardSets.get(kingdomService.selectionMode) : null;
            self.rawSearchObjects = getCardObjects(self.searchString, override);
            self.update();
        };
        self.updateSearchString();
        kingdomService.resetMode();
        $scope.$on(Events.SELECTION_MODE_CHANGED, self.updateSearchString);

        var addSearchedCard = function addSearchedCard() {
            var modes = [CardNames.YOUNG_WITCH, CardNames.FERRYMAN, CardNames.RIVERBOAT, CardNames.WAY_OF_THE_MOUSE, CardNames.DRUID, CardNames.OBELISK] + getValues(CardNames).filter(function(c) {
                return c.isTrait();
            });
            var ownedFlags = cardService.ownedBoons;

            if (self.searchString) {
                var cardsToAdd = [];
                var specialRules = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES);

                var getBestCandidate = function getBestCandidate(query, cardUniverse) {
                    var candidates = getCardObjects(query, cardUniverse);
                    var exact = candidates.find(function(c) {
                        return c.name.toLowerCase() === query.toLowerCase();
                    });
                    if (isUndefined(exact)) {
                        if (candidates.length > 0) {
                            return candidates[0];
                        }
                    } else {
                        return exact;
                    }
                    return null;
                };

                var parseQuery = function parseQuery(query, mode) {
                    var queries = [];
                    // Not good enough at regex to do this as a regex
                    var currentQuery = "";
                    var currentLevel = 0;
                    for (var i = 0; i < query.length; i++) {
                        if (query[i] === "," && currentLevel === 0) {
                            queries.push(currentQuery);
                            currentQuery = "";
                        } else {
                            if (query[i] === "(") {
                                currentLevel++;
                            } else if (query[i] === ")") {
                                currentLevel--;
                            }
                            currentQuery += query[i];
                        }
                    }
                    if (currentQuery.length > 0) {
                        queries.push(currentQuery);
                    }
                    queries = queries.map(function(s) {
                        return s.replace(/^\s+|\s+$/g, "");
                    });
                    queries.forEach(function(q) {
                        switch (q.toLowerCase()) {
                            case LANGUAGE.getPhrase[Phrases.COLONIES].toLowerCase():
                                specialRules.useColonies = TernaryField.YES;
                                break;
                            case LANGUAGE.getPhrase[Phrases.NO_COLONIES].toLowerCase():
                                specialRules.useColonies = TernaryField.NO;
                                break;
                            case LANGUAGE.getPhrase[Phrases.SHELTERS].toLowerCase():
                                specialRules.useShelters = TernaryField.YES;
                                break;
                            case LANGUAGE.getPhrase[Phrases.NO_SHELTERS].toLowerCase():
                                specialRules.useShelters = TernaryField.NO;
                                break;
                            default:
                                var blocks = /(.*?)\s*(?:\((.*)\)|$)/.exec(q);
                                var cardUniverse = null;
                                if (cardSets.has(mode)) {
                                    cardUniverse = cardSets.get(mode);
                                    if (!asPileModes.includes(mode)) {
                                        cardUniverse = cardUniverse.flatMap(function(card) {
                                            return kingdomService.pileToCards(card);
                                        });
                                    }
                                }
                                var result = getBestCandidate(blocks[1], cardUniverse);
                                if (result !== null) {
                                    cardsToAdd.push({
                                        card: result,
                                        mode: mode
                                    });
                                    if (modes.includes(result) && !isUndefined(blocks[2])) {
                                        parseQuery(blocks[2], result);
                                    }
                                }
                                break;
                        }
                    });
                };
                parseQuery(self.searchString, CardNames.BACK);

                kingdomService.addMultiple(cardsToAdd);
                tableService.changeRule(new TableRule(TableRuleIds.SPECIAL_KINGDOM_RULES, -1, specialRules));
                kingdomService.selectionMode = CardNames.BACK;
            }
            self.searchString = "";
            self.updateSearchString();
        };

        self.onSubmit = function(e) {
            if (e.which === 13) {
                addSearchedCard();
            }
        };

        self.getAllyText = function() {
            return LANGUAGE.getType[Types.ALLY];
        };

        self.addActiveExpansion = function() {
            kingdomService.addExpansion(self.activeExpansion);
        };

        self.addCard = function(c) {
            kingdomService.addCard(c);
            self.searchString = "";
            self.updateSearchString();
        };
        self.addLandscape = function(c) {
            kingdomService.addLandscape(c);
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
            self.activeLevel = -1;
            self.updateSearchString();
        };

        self.studyRequest = function(card) {
            metaBroadcaster.send(Events.CARD_STUDY_REQUEST, card);
        };

        self.expansionTooltip = function(e) {
            document.getElementById("tooltip").className = "table-tooltip";
            // Labelling
            var label = LANGUAGE.getExpansionName[e.name];
            document.getElementById("tooltip").innerHTML = label;

            // Positioning
            var index = self.expansions.indexOf(e);
            var boundingBox = document.querySelectorAll(".card-selector-expansions .kingdom-expansion-icon")[index].getBoundingClientRect();
            var iconOffset = document.querySelectorAll(".card-selector-expansions .kingdom-expansion-icon")[index].offsetWidth / 2;
            var tooltipOffset = document.getElementById("tooltip").offsetWidth / 2;
            document.getElementById("tooltip").style.top = boundingBox.top - boundingBox.height + "px";
            document.getElementById("tooltip").style.left = boundingBox.left + iconOffset - tooltipOffset + "px";
        };
        self.hideTooltip = function() {
            document.getElementById("tooltip").className = "table-tooltip hidden";
        };

        self.activeLevel = -1;
        self.setLevel = function(level) {
            if (level === self.activeLevel) self.activeLevel = -1;
            else self.activeLevel = level;
            self.activeExpansion = null;
            self.updateSearchString();
        };

        self.getPoolSelectorLabel = function() {
            return LANGUAGE.getPhrase[Phrases.CARD_POOL_LEVEL];
        };

        self.activeExpansionIsDeprecated = function() {
            return self.activeExpansion === Expansions.DEPRECATED;
        };

        self.replayLastKingdom = function() {
            if (kingdomService.lastSeenKingdom !== null) {
                kingdomService.kingdom = [];
                self.searchString = kingdomService.lastSeenKingdom;
                addSearchedCard();
            }
        };
        self.hasLastKingdom = function() {
            return kingdomService.lastSeenKingdom !== null;
        };
        self.getReplayLabel = function() {
            return LANGUAGE.getPhrase[Phrases.REPLAY_LAST_KINGDOM];
        };
        self.cardSizeMini = CardSizes.MINI;

        cardContainer.onscroll = function(e) {
            if (cardContainer.scrollTop + cardContainer.clientHeight > cardContainer.scrollHeight - cardContainer.clientHeight / 3) {
                if (self.objectCount < self.rawSearchObjects.length) {
                    self.objectCount += 10;
                    self.objectCount = Math.min(self.rawSearchObjects.length, self.objectCount);
                    self.update();
                }
            }
        };

        window.addEventListener("resize", self.update);
        $scope.$on('$destroy', function() {
            window.removeEventListener("resize", self.update);
        });
    }],
    template: "\n            <div class=\"fieldset-div table-fieldset card-selector\">\n                <div class=\"fieldset-title unselectable\"> {{$ctrl.getFullTitle()}}</div>\n                <div class=\"card-selector-content\">\n                    <div class=\"card-selector-pools\">\n                        <div class=\"pool-selector-label\"> {{$ctrl.getPoolSelectorLabel()}}</div>\n                        <div\n                          class=\"selection-level\"\n                          ng-repeat=\"level in [].constructor(10) track by $index\"\n                          ng-class=\"{active: $index === $ctrl.activeLevel}\"\n                          ng-click=\"$ctrl.setLevel($index)\">\n                            {{$index + 1}}\n                        </div>\n                    </div>\n                    <div class=\"card-selector-expansions\">\n                        <div\n                          class=\"kingdom-expansion-icon\"\n                          ng-repeat=\"e in $ctrl.expansions\"\n                          ng-class=\"{active: e === $ctrl.activeExpansion}\"\n                          ng-style=\"{order: e.displayOrder}\"\n                          ng-click=\"$ctrl.setExpansion(e)\"\n                          ng-mouseover=\"$ctrl.expansionTooltip(e)\"\n                          ng-mouseleave=\"$ctrl.hideTooltip()\">\n                            <img class=\"selection-set-icon solo\" ng-src=\"{{$ctrl.getExpansionIcon(e)}}\" />\n                            <div class=\"selection-set-background\"></div>\n                        </div>\n                    </div>\n                    <div class=\"card-selector-row\">\n                        <input\n                          type=\"text\"\n                          class=\"card-selector-input\"\n                          ng-model=\"$ctrl.searchString\"\n                          ng-change=\"$ctrl.updateSearchString()\"\n                          ng-keypress=\"$ctrl.onSubmit($event)\"\n                          placeholder=\"{{$ctrl.cardAutofill}}\">\n                        </input>\n                        <div\n                          class=\"kingdom-replay-button copper-button\"\n                          ng-if=\"$ctrl.hasLastKingdom()\"\n                          ng-click=\"$ctrl.replayLastKingdom()\">\n                            {{$ctrl.getReplayLabel()}}\n                        </div>\n                    </div>\n                    <div class=\"card-selector-cards\" when-ready=\"$ctrl.onLoad()\">\n                        <div\n                          class=\"kingdom-selector-card\"\n                          ng-if=\"!$ctrl.searchString && $ctrl.activeExpansion !== null && !$ctrl.activeExpansionIsDeprecated()\"\n                          ng-click=\"$ctrl.addActiveExpansion()\">\n                            <anonymous-card card-name=\"$ctrl.backCard\" card-size=\"$ctrl.cardSizeMini\"></anonymous-card>\n                            <div class=\"selection-set-title\">{{$ctrl.getExpansionName($ctrl.activeExpansion)}}</div>\n                            <img class=\"selection-set-icon\" ng-src=\"{{$ctrl.getExpansionIcon($ctrl.activeExpansion)}}\" />\n                            <div class=\"selection-set-background\"></div>\n                        </div>\n                    </div>\n                </div>\n            </div>\n        "
});