"use strict";

var _slicedToArray = function() {
    function sliceIterator(arr, i) {
        var _arr = [];
        var _n = true;
        var _d = false;
        var _e = undefined;
        try {
            for (var _i = arr[Symbol.iterator](), _s; !(_n = (_s = _i.next()).done); _n = true) {
                _arr.push(_s.value);
                if (i && _arr.length === i) break;
            }
        } catch (err) {
            _d = true;
            _e = err;
        } finally {
            try {
                if (!_n && _i["return"]) _i["return"]();
            } finally {
                if (_d) throw _e;
            }
        }
        return _arr;
    }
    return function(arr, i) {
        if (Array.isArray(arr)) {
            return arr;
        } else if (Symbol.iterator in Object(arr)) {
            return sliceIterator(arr, i);
        } else {
            throw new TypeError("Invalid attempt to destructure non-iterable instance");
        }
    };
}();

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

webclient.component("kingdomRules", {
    bindings: {
        showingSelector: "=",
        toggleSelector: "=",
        shouldShowAdvancedRules: "="
    },
    controller: ['tableService', 'replayService', 'cardService', '$scope', 'kingdomService', 'metaBroadcaster', function(tableService, replayService, cardService, $scope, kingdomService, metaBroadcaster) {
        var self = this;
        self.title = LANGUAGE.getLobbyTexts['KINGDOM_OPTIONS'];
        self.kingdomSelectionLabel = LANGUAGE.getLobbyButtons['SELECT_KINGDOM'];
        self.clearKingdomLabel = LANGUAGE.getLobbyButtons['CLEAR_SELECTION'];
        self.loadGameLabel = getPhrase(Phrases.LOAD_OLD_GAME);
        self.listsLabel = LANGUAGE.getLobbyTexts['RESPECTED_CARDS'];
        self.inputLabel = LANGUAGE.getLobbyTexts.ADD_CARDS_AUTOCOMPLETE;
        self.getExpansionName = function(expansion) {
            return LANGUAGE.getExpansionName[expansion];
        };
        self.getExpansionIcon = function(expansion) {
            return expansion.getExpansionSymbolURL(true);
        };
        self.getAllExpansionIcon = function() {
            return "images/elements/fullscreen-icon.png";
        };

        self.isHost = function() {
            return tableService.heroIsHost();
        };

        self.back = CardNames.BACK;
        var requiredObjects = void 0;

        var updateKingdomCode = function updateKingdomCode() {
            var specialRules = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES);
            var shelterCode = specialRules.useShelters === TernaryField.RANDOM ? -1 : specialRules.useShelters === TernaryField.YES ? 1 : 0;
            var coloniesCode = specialRules.useColonies === TernaryField.RANDOM ? -1 : specialRules.useColonies === TernaryField.YES ? 1 : 0;
            self.kingdomCode = kingdomService.stringifyKingdom(self.requiredCards.concat(self.requiredLandscapes).map(function(c) {
                return c.cardName;
            }), specialRules.baneCard, specialRules.ferrymanCard, specialRules.riverboatCard, specialRules.mouseToy, specialRules.druidBoons, specialRules.obeliskPile, specialRules.traitTargets, shelterCode, coloniesCode);
        };
        var updateRequiredObjects = function updateRequiredObjects() {
            requiredObjects = tableService.hasTable() ? tableService.getRuleValue(TableRuleIds.REQUIRED_CARDS) : [];

            self.requiredCards = requiredObjects.filter(function(x) {
                return x instanceof RequiredCard;
            }).filter(function(c) {
                return !c.cardName.isLandscape();
            });
            self.requiredCards.sort(function(a, b) {
                return cardNameSorter(a.cardName, b.cardName);
            });
            self.requiredLandscapes = requiredObjects.filter(function(x) {
                return x instanceof RequiredCard;
            }).filter(function(c) {
                return c.cardName.isLandscape();
            });

            self.requiredSelectors = requiredObjects.filter(function(x) {
                return x instanceof RequiredLandscapeTypes;
            });
            self.requiredExpansions = requiredObjects.filter(function(x) {
                return x instanceof RequiredExpansion;
            });
            self.landscapeCount = self.requiredLandscapes.length + self.requiredSelectors.length;

            self.blankSlots = 10 - self.requiredCards.length - self.requiredExpansions.length;
            updateKingdomCode();
        };
        updateRequiredObjects();

        self.addLandscape = function() {
            var kingdom = tableService.getRuleValue(TableRuleIds.REQUIRED_CARDS);
            var specialRules = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES);
            kingdom.push(new RequiredLandscapeTypes(LANDSCAPE_TYPES.ALL));

            var _kingdomService$allyL = kingdomService.allyLiaisonCheck(kingdom, specialRules);

            var _kingdomService$allyL2 = _slicedToArray(_kingdomService$allyL, 2);

            kingdom = _kingdomService$allyL2[0];
            specialRules = _kingdomService$allyL2[1];

            tableService.changeRule(new TableRule(TableRuleIds.REQUIRED_CARDS, -1, kingdom));
            updateRequiredObjects();
        };

        self.clearKingdom = function() {
            if (self.loadingReplay) self.toggleReplay();
            var kingdom = [new RequiredLandscapeTypes(LANDSCAPE_TYPES.ALL), new RequiredLandscapeTypes(LANDSCAPE_TYPES.ALL - LANDSCAPE_TYPES.WAY)];
            tableService.changeRule(new TableRule(TableRuleIds.REQUIRED_CARDS, -1, kingdom));
            var specialRules = new SpecialKingdomRules(TernaryField.RANDOM, TernaryField.RANDOM, [], []);
            tableService.changeRule(new TableRule(TableRuleIds.SPECIAL_KINGDOM_RULES, -1, specialRules));
            tableService.changeRule(new TableRule(TableRuleIds.USED_EXPANSIONS, -1, ObjectValues(Expansions).filter(function(e) {
                return e !== Expansions.DEPRECATED;
            })));
            kingdomService.selectionMode = CardNames.BACK;
            updateRequiredObjects();
        };

        self.cardLists = [{
            ruleId: 2,
            text: LANGUAGE.getLobbyButtons['LIST_LIKED']
        }, {
            ruleId: 3,
            text: LANGUAGE.getLobbyButtons['LIST_DISLIKED']
        }, {
            ruleId: 0,
            text: LANGUAGE.getLobbyButtons['LIST_BANNED']
        }];
        self.toggle = function(i) {
            if (self.isHost()) {
                var ruleId = self.cardLists[i].ruleId;
                var respected = tableService.getRuleValue(TableRuleIds.RESPECTED_CARD_LISTS);
                if (respected.includes(ruleId)) {
                    respected.splice(respected.indexOf(ruleId), 1);
                } else {
                    respected.push(ruleId);
                }
                var rule = new TableRule(TableRuleIds.RESPECTED_CARD_LISTS, respected);
                tableService.changeRule(rule);
            }
        };
        self.listActive = function(i) {
            return tableService.hasTable() ? tableService.getRuleValue(TableRuleIds.RESPECTED_CARD_LISTS).includes(self.cardLists[i].ruleId) : false;
        };

        self.checkRule = function(rule) {
            if (tableService.hasTable()) {
                var list = tableService.getRuleValue(TableRuleIds.SCRIPTED_RULES);
                return list.includes(rule);
            }
        };
        self.toggleRule = function(rule) {
            if (self.isHost()) {
                var list = tableService.getRuleValue(TableRuleIds.SCRIPTED_RULES);
                if (list.includes(rule)) {
                    list.splice(list.indexOf(rule), 1);
                } else {
                    list.push(rule);
                }
                tableService.changeRule(new TableRule(TableRuleIds.SCRIPTED_RULES, list));
            }
        };

        self.toggleSelectorSafe = function() {
            if (!self.loadingReplay && self.isHost()) {
                if (!self.shouldShowAdvancedRules) self.shouldShowAdvancedRules = true;
                else self.toggleSelector();
            }
        };

        self.getReplayIdText = function() {
            return getPhrase(Phrases.GAME_ID);
        };
        self.getDecisionText = function() {
            return getPhrase(Phrases.DECISION_INDEX);
        };
        self.loadReplayLabel = getPhrase(Phrases.LOAD_GAME);
        self.loadFromEndLabel = LANGUAGE.getLobbyButtons['LOAD_FROM_END'];

        self.hasReplay = function() {
            return tableService.hasTable() ? tableService.getRuleValue(TableRuleIds.REPLAY_INSTRUCTIONS).gameId != 0 : false;
        };
        self.loadingReplay = self.hasReplay();
        self.showReplay = function() {
            return tableService.heroIsHost() ? self.loadingReplay : self.hasReplay();
        };
        var currentReplay = tableService.getRuleValue(TableRuleIds.REPLAY_INSTRUCTIONS);
        self.replayId = currentReplay.gameId;
        self.replayDecision = currentReplay.decisionIndex;
        self.toggleReplay = function() {
            if (tableService.heroIsHost()) {
                self.loadingReplay = !self.loadingReplay;
                if (!self.loadingReplay) {
                    var replay = new ReplayInstructions(0, 0, []);
                    tableService.changeRule(new TableRule(TableRuleIds.REPLAY_INSTRUCTIONS, replay));
                } else {
                    self.showingSelector = false;
                }
            }
        };

        self.sanitizeReplay = function() {
            self.replayId = parseInt(self.replayId);
            self.replayDecision = parseInt(self.replayDecision);
        };

        self.scrub = function(e) {
            self.replayId = parseInt(document.getElementById("table-replay-id").value);
            self.replayDecision = parseInt(document.getElementById("table-replay-decision").value);

            if (e.keyCode == 13) {
                var replay = tableService.getRuleValue(TableRuleIds.REPLAY_INSTRUCTIONS);
                replay.gameId = self.replayId;
                replay.decisionIndex = self.replayDecision;
                tableService.changeRule(new TableRule(TableRuleIds.REPLAY_INSTRUCTIONS, replay));
            }
        };

        var derandomizePlayerOrder = function derandomizePlayerOrder() {
            var order = tableService.getBeings().map(function(p, i) {
                return new OrderedPlayer(p, i);
            });
            tableService.changeRule(new TableRule(TableRuleIds.PLAYER_ORDER, new PlayerOrder(order)));
        };

        self.loadReplay = function() {
            self.replayId = parseInt(document.getElementById("table-replay-id").value);
            self.replayDecision = parseInt(document.getElementById("table-replay-decision").value);
            var replay = tableService.getRuleValue(TableRuleIds.REPLAY_INSTRUCTIONS);
            replay.gameId = self.replayId;
            replay.decisionIndex = self.replayDecision;
            replay.playerList = [];
            tableService.changeRule(new TableRule(TableRuleIds.REPLAY_INSTRUCTIONS, replay));
            derandomizePlayerOrder();
        };

        self.loadFromEnd = function() {
            document.getElementById("table-replay-decision").value = -1;
            self.replayDecision = -1;
            self.loadReplay();
        };

        self.inactiveColonies = function() {
            return tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES).useColonies === TernaryField.NO;
        };
        self.randomColonies = function() {
            return tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES).useColonies === TernaryField.RANDOM;
        };
        self.colonyCards = function() {
            if (self.inactiveColonies()) return [CardNames.PROVINCE, CardNames.GOLD];
            else return [CardNames.COLONY, CardNames.PLATINUM];
        };

        // Extra stuff is to prevent ng-dupes
        var shelters = [{
            card: CardNames.HOVEL,
            index: 1
        }, {
            card: CardNames.NECROPOLIS,
            index: 2
        }, {
            card: CardNames.OVERGROWN_ESTATE,
            index: 3
        }];

        var estates = [{
            card: CardNames.ESTATE,
            index: 1
        }, {
            card: CardNames.ESTATE,
            index: 2
        }, {
            card: CardNames.ESTATE,
            index: 3
        }];

        self.sheltersCards = function() {
            if (self.forceShelters() || self.randomShelters()) return shelters;
            else return estates;
        };
        self.toggleColonies = function() {
            if (self.isHost()) {
                var specialRules = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES);
                specialRules.useColonies = cycleTernary(specialRules.useColonies);
                tableService.changeRule(new TableRule(TableRuleIds.SPECIAL_KINGDOM_RULES, -1, specialRules));
                updateKingdomCode();
            }
        };

        self.randomShelters = function() {
            return tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES).useShelters === TernaryField.RANDOM;
        };
        self.forceShelters = function() {
            return tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES).useShelters === TernaryField.YES;
        };

        self.toggleShelters = function() {
            if (self.isHost()) {
                var specialRules = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES);
                specialRules.useShelters = cycleTernary(specialRules.useShelters);
                tableService.changeRule(new TableRule(TableRuleIds.SPECIAL_KINGDOM_RULES, -1, specialRules));
                updateKingdomCode();
            }
        };

        self.hasInset = function(card) {
            return card && ([CardNames.YOUNG_WITCH, CardNames.WAY_OF_THE_MOUSE, CardNames.DRUID, CardNames.OBELISK, CardNames.FERRYMAN, CardNames.RIVERBOAT].includes(card.cardName) || card.cardName.isTrait());
        };
        self.getInsets = function(card) {
            if (card.cardName === CardNames.YOUNG_WITCH) {
                var bane = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES).baneCard;
                return [bane ? bane : CardNames.BACK];
            } else if (card.cardName === CardNames.FERRYMAN) {
                var target = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES).ferrymanCard;
                return [target ? target : CardNames.BACK];
            } else if (card.cardName === CardNames.RIVERBOAT) {
                var _target = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES).riverboatCard;
                return [_target ? _target : CardNames.BACK];
            } else if (card.cardName === CardNames.WAY_OF_THE_MOUSE) {
                var toy = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES).mouseToy;
                return [toy ? toy : CardNames.BACK];
            } else if (card.cardName === CardNames.DRUID) {
                var boons = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES).druidBoons;
                return !isUndefined(boons) && boons.length > 0 ? boons : [CardNames.BACK];
            } else if (card.cardName === CardNames.OBELISK) {
                var obeliskPile = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES).obeliskPile;
                return [obeliskPile ? obeliskPile : CardNames.BACK];
            } else if (card.cardName.isTrait()) {
                var traitTargets = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES).traitTargets;
                return [traitTargets.has(card.cardName) ? traitTargets.get(card.cardName) : CardNames.BACK];
            } else {
                return CardNames.BACK;
            }
        };
        self.activeInset = function(card) {
            return card.cardName === kingdomService.selectionMode && self.showingSelector;
        };
        self.noActiveInset = function() {
            return kingdomService.selectionMode === CardNames.BACK && self.showingSelector;
        };
        self.setMode = function(card, $event) {
            $event.stopPropagation();
            if (!self.showingSelector) self.toggleSelectorSafe();
            if (kingdomService.selectionMode === card.cardName) {
                kingdomService.removeSpecialCard(); // actually removing it
            } else kingdomService.selectionMode = card.cardName;
            metaBroadcaster.send(Events.SELECTION_MODE_CHANGED);
        };
        self.clickEmptyCard = function($event) {
            if (!self.isHost()) return;
            $event.stopPropagation();
            self.toggleSelectorSafe();
            self.resetSelection();
        };
        self.resetSelection = function() {
            kingdomService.selectionMode = CardNames.BACK;
            metaBroadcaster.send(Events.SELECTION_MODE_CHANGED);
        };
        self.removeCard = function(card, $event) {
            if (!self.isHost()) return;
            $event.stopPropagation();
            self.resetSelection();
            kingdomService.removeCard(card.cardName);
            updateRequiredObjects();
        };
        self.removeExpansion = function(expansion, $event) {
            if (!self.isHost()) return;
            $event.stopPropagation();
            self.resetSelection();
            kingdomService.removeExpansion(expansion);
            updateRequiredObjects();
        };

        self.expansions = Object.values(Expansions).filter(function(e) {
            return !DISABLED_EXPANSIONS.includes(e) && e !== Expansions.DEPRECATED;
        });
        self.expansions.sort(function(a, b) {
            return a.displayOrder - b.displayOrder;
        });
        self.expansionActive = function(e) {
            var expansions = tableService.getRuleValue(TableRuleIds.USED_EXPANSIONS);
            return expansions.includes(e);
        };
        self.anyExpansionActive = function() {
            var expansions = tableService.getRuleValue(TableRuleIds.USED_EXPANSIONS);
            return expansions.length > 0;
        };
        self.toggleExpansion = function(e) {
            if (!self.isHost()) return;
            var expansions = tableService.getRuleValue(TableRuleIds.USED_EXPANSIONS);

            var i = expansions.indexOf(e);
            if (i > -1) {
                if (expansions.length > 1) expansions.splice(i, 1);
            } else {
                expansions.push(e);
            }
            tableService.changeRule(new TableRule(TableRuleIds.USED_EXPANSIONS, -1, expansions));
        };
        self.toggleAllExpansions = function() {
            if (!self.isHost()) return;
            var expansions = self.anyExpansionActive() ? [] : [].concat(_toConsumableArray(self.expansions));
            tableService.changeRule(new TableRule(TableRuleIds.USED_EXPANSIONS, -1, expansions));
        };
        $scope.$on(Events.TABLE_JOINED, updateRequiredObjects);
        $scope.$on(Events.TABLE_RULE_CHANGED, function(e, r) {
            if (r.rule.id === TableRuleIds.REPLAY_INSTRUCTIONS) {
                self.replayId = r.rule.value.gameId;
                self.replayDecision = r.rule.value.decisionIndex;
                try {
                    document.getElementById("table-replay-id").value = self.replayId;
                    document.getElementById("table-replay-decision").value = self.replayDecision;
                } catch (error) {}

                var n = r.rule.value.playerList.length;

                if (n > 0 && n >= tableService.getBeings().length && self.isHost()) {
                    var rule = new TableRule(TableRuleIds.MIN_PLAYERS, n);
                    tableService.changeRule(rule);
                    rule = new TableRule(TableRuleIds.MAX_PLAYERS, n);
                    tableService.changeRule(rule);
                }
            } else if (r.rule.id === TableRuleIds.REQUIRED_CARDS) {
                self.shouldShowAdvancedRules = true;
                updateRequiredObjects();
            }
            $scope.$digest();
        });

        self.colonyLabel = function() {
            var t = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES).useColonies;
            return LANGUAGE.getLobbyButtons.SELECT_COLONIES + LANGUAGE.getTernaryFieldTexts[t];
        };

        self.shelterLabel = function() {
            var t = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES).useShelters;
            return LANGUAGE.getLobbyButtons.SELECT_SHELTERS + LANGUAGE.getTernaryFieldTexts[t];
        };

        self.cardPool = tableService.getRuleValue(TableRuleIds.CARD_POOL_LEVEL);
        self.getCardPoolLabel = function() {
            return LANGUAGE.getTableRule[TableRuleIds.CARD_POOL_LEVEL];
        };
        self.updateCardPool = function() {
            self.cardPool = parseInt(self.cardPool);
            if (!(self.cardPool >= self.cardPoolMin && self.cardPool <= self.cardPoolMax)) {
                self.cardPool = self.cardPoolMax;
            }
            tableService.changeRule(new TableRule(TableRuleIds.CARD_POOL_LEVEL, self.cardPool));
        };
        self.shiftCardPool = function(shiftAmount) {
            self.cardPool += shiftAmount;
            self.cardPool = Math.min(Math.max(self.cardPool, self.cardPoolMin), self.cardPoolMax);
            self.updateCardPool();
        };
        self.cardPoolMin = 1;
        self.cardPoolMax = 10;

        var setTooltip = function setTooltip(elementId) {
            var label = void 0,
                t = void 0;
            switch (elementId) {
                case "colony-selector":
                    t = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES).useColonies;
                    label = LANGUAGE.getLobbyButtons.SELECT_COLONIES + LANGUAGE.getTernaryFieldTexts[t];
                    break;
                case "shelter-selector":
                    t = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES).useShelters;
                    label = LANGUAGE.getLobbyButtons.SELECT_SHELTERS + LANGUAGE.getTernaryFieldTexts[t];
                    break;
            }
            document.getElementById("tooltip").innerHTML = label;
        };
        var positionTooltip = function positionTooltip(elementId) {
            var boundingBox = document.getElementById(elementId).getBoundingClientRect();
            var iconOffset = document.getElementById(elementId).offsetWidth / 2;
            var tooltipOffset = document.getElementById("tooltip").offsetWidth / 2;
            document.getElementById("tooltip").style.top = boundingBox.top - boundingBox.height / 2 + "px";
            document.getElementById("tooltip").style.left = boundingBox.left + iconOffset - tooltipOffset + "px";
        };
        self.expansionTooltip = function(e) {
            document.getElementById("tooltip").className = "table-tooltip";
            // Labelling
            var label = e ? LANGUAGE.getExpansionName[e.name] : LANGUAGE.getPhrase[Phrases.ALL];
            document.getElementById("tooltip").innerHTML = label;

            // Positioning
            var index = e ? self.expansions.indexOf(e) : self.expansions.length;
            var boundingBox = document.querySelectorAll(".kingdom-expansion-icon")[index].getBoundingClientRect();
            var iconOffset = document.querySelectorAll(".kingdom-expansion-icon")[index].offsetWidth / 2;
            var tooltipOffset = document.getElementById("tooltip").offsetWidth / 2;
            document.getElementById("tooltip").style.top = boundingBox.top - boundingBox.height + "px";
            document.getElementById("tooltip").style.left = boundingBox.left + iconOffset - tooltipOffset + "px";
        };
        self.hideTooltip = function() {
            document.getElementById("tooltip").className = "table-tooltip hidden";
        };

        self.cardSizeMini = CardSizes.MINI;
    }],
    template: "\n            <div class=\"fieldset-div table-fieldset kingdom-options\">\n                <div class=\"fieldset-title\"> {{$ctrl.title}}</div>\n                <div\n                  class=\"table-kingdom-display\"\n                  ng-if=\"!$ctrl.loadingReplay && !$ctrl.showReplay() && $ctrl.shouldShowAdvancedRules\">\n                    <div class=\"table-kingdom-cards\">\n                        <div\n                          class=\"table-kingdom-card\"\n                          ng-repeat=\"card in $ctrl.requiredCards track by $index\">\n                            <anonymous-card\n                              card-name=\"card.cardName\"\n                              card-size=\"$ctrl.cardSizeMini\"\n                              ng-class=\"{clickable: $ctrl.isHost()}\"\n                              ng-click=\"$ctrl.removeCard(card, $event)\">\n                            </anonymous-card>\n                            <div class=\"red-cross\" ng-if=\"$ctrl.isHost()\"></div>\n                            <div class=\"table-kingdom-card-inset-container\">\n                                <div\n                                  class=\"table-kingdom-card-inset\"\n                                  ng-if=\"$ctrl.hasInset(card)\"\n                                  ng-repeat=\"inset in $ctrl.getInsets(card)\"\n                                  ng-click=\"$ctrl.setMode(card, $event)\"\n                                  ng-class=\"{active: $ctrl.activeInset(card),\n                                             clickable: $ctrl.isHost(),\n                                             landscape: inset.isLandscape()}\">\n                                    <anonymous-card\n                                      card-name=\"inset\"\n                                      card-size=\"$ctrl.cardSizeMini\">\n                                    </anonymous-card>\n                                    <div class=\"kingdom-random-symbol\" ng-if=\"inset===$ctrl.back\"></div>\n                                </div>\n                            </div>\n                        </div>\n                        <div\n                          class=\"table-kingdom-card\"\n                          ng-repeat=\"expansion in $ctrl.requiredExpansions\"\n                          ng-class=\"{clickable: $ctrl.isHost()}\"\n                          ng-click=\"$ctrl.removeExpansion(expansion, $event)\">\n                            <div class=\"red-cross\"></div>\n                            <anonymous-card\n                              card-name=\"$ctrl.back\"\n                              card-size=\"$ctrl.cardSizeMini\">\n                            </anonymous-card>\n                            <div class=\"selection-set-title\">{{$ctrl.getExpansionName(expansion.expansion)}}</div>\n                            <img class=\"selection-set-icon\" ng-src=\"{{$ctrl.getExpansionIcon(expansion.expansion)}}\" />\n                            <div class=\"selection-set-background\"></div>\n                        </div>\n                        <div\n                          class=\"table-kingdom-card\"\n                          ng-class=\"{active: $ctrl.noActiveInset(), clickable: $ctrl.isHost()}\"\n                          ng-repeat=\"i in [].constructor($ctrl.blankSlots) track by $index\">\n                            <anonymous-card\n                                card-name=\"$ctrl.back\"\n                                card-size=\"$ctrl.cardSizeMini\"\n                                ng-click=\"$ctrl.clickEmptyCard($event)\">\n                            </anonymous-card>\n                        </div>\n                    </div>\n                    <div\n                      class=\"table-kingdom-landscapes\"\n                      ng-class=\"{narrow: $ctrl.landscapeCount < 2}\">\n                        <div\n                          class=\"table-kingdom-landscape\"\n                          ng-repeat=\"card in $ctrl.requiredLandscapes\">\n                            <anonymous-card\n                              card-name=\"card.cardName\"\n                              card-size=\"$ctrl.cardSizeMini\"\n                              ng-class=\"{clickable: $ctrl.isHost()}\"\n                              ng-click=\"$ctrl.removeCard(card, $event)\">\n                            </anonymous-card>\n                            <div class=\"table-kingdom-card-inset-container\">\n                                <div\n                                  class=\"table-kingdom-card-inset\"\n                                  ng-if=\"$ctrl.hasInset(card)\"\n                                  ng-repeat=\"inset in $ctrl.getInsets(card)\"\n                                  ng-click=\"$ctrl.setMode(card, $event)\"\n                                  ng-class=\"{active: $ctrl.activeInset(card),\n                                             clickable: $ctrl.isHost(),\n                                             landscape: inset.isLandscape()}\">\n                                    <anonymous-card\n                                      card-name=\"inset\"\n                                      card-size=\"$ctrl.cardSizeMini\">\n                                    </anonymous-card>\n                                    <div class=\"kingdom-random-symbol\" ng-if=\"inset===$ctrl.back\"></div>\n                                </div>\n                            </div>\n                        </div>\n                        <landscape-selector\n                          class=\"table-kingdom-landscape\"\n                          ng-repeat=\"l in $ctrl.requiredSelectors track by $index\"\n                          types=\"l.landscapeTypes\"\n                          is-host=\"$ctrl.isHost()\"\n                          index=\"$index\">\n                        </landscape-selector>\n                        <div\n                          class=\"table-kingdom-landscape add-landscape\"\n                          ng-if=\"$ctrl.landscapeCount < 4 && $ctrl.isHost()\"\n                          ng-click=\"$ctrl.addLandscape()\">\n                            <div class=\"add-landscape-inner\"></div>\n                        </div>\n                    </div>\n                </div>\n                <div class=\"kingdom-code-display\" ng-if=\"!$ctrl.loadingReplay && !$ctrl.showReplay() && $ctrl.kingdomCode.length > 0\"> {{$ctrl.kingdomCode}} </div>\n                <div class=\"used-expansions-display\" ng-if=\"!$ctrl.loadingReplay && !$ctrl.showReplay() && $ctrl.shouldShowAdvancedRules\">\n                    <div\n                      class=\"kingdom-expansion-icon\"\n                      ng-repeat=\"e in ::$ctrl.expansions\"\n                      ng-class=\"{active: $ctrl.expansionActive(e),\n                                 clickable: $ctrl.isHost()}\"\n                      ng-click=\"$ctrl.toggleExpansion(e)\"\n                      ng-mouseover=\"$ctrl.expansionTooltip(e)\"\n                      ng-mouseleave=\"$ctrl.hideTooltip()\">\n                        <img class=\"selection-set-icon solo\" ng-src=\"{{$ctrl.getExpansionIcon(e)}}\" />\n                        <div class=\"selection-set-background\"></div>\n                    </div>\n                    <div\n                      class=\"kingdom-expansion-icon\"\n                      ng-class=\"{active: $ctrl.anyExpansionActive(),\n                                 clickable: $ctrl.isHost()}\"\n                      ng-click=\"$ctrl.toggleAllExpansions()\"\n                      ng-mouseover=\"$ctrl.expansionTooltip()\"\n                      ng-mouseleave=\"$ctrl.hideTooltip()\">\n                        <img class=\"selection-set-icon solo\" ng-src=\"{{$ctrl.getAllExpansionIcon()}}\" />\n                        <div class=\"selection-set-background\"></div>\n                    </div>\n                </div>\n                <div class=\"special-rules-display\" ng-if=\"!$ctrl.loadingReplay && !$ctrl.showReplay()\">\n                    <div class=\"selector-button stone-button unselectable\"\n                         ng-class=\"{activated: $ctrl.showingSelector,\n                                    enlarged: !$ctrl.shouldShowAdvancedRules,\n                                    'no-shift': !$ctrl.shouldShowAdvancedRules}\"\n                         ng-if=\"$ctrl.isHost()\"\n                         ng-click=\"$ctrl.clickEmptyCard($event)\">\n                        {{$ctrl.kingdomSelectionLabel}}\n                    </div>\n                    <div\n                      id=\"colony-selector\"\n                      class=\"special-selector\"\n                      ng-class=\"{clickable: $ctrl.isHost()}\"\n                      ng-click=\"$ctrl.toggleColonies()\"\n                      ng-if=\"$ctrl.shouldShowAdvancedRules\">\n                        <div class=\"special-card-container\">\n                            <div class=\"special-card-crop-wrapper\" ng-style=\"{'z-index': $index}\" ng-repeat=\"card in $ctrl.colonyCards()\">\n                                <div class=\"table-kingdom-card\">\n                                    <anonymous-card\n                                        card-size=\"$ctrl.cardSizeMini\"\n                                        card-name=\"card\">\n                                    </anonymous-card>\n                                </div>\n                            </div>\n                        </div>\n                        <div class=\"special-random-symbol\" ng-if=\"$ctrl.randomColonies()\"></div>\n                        <div \n                          class=\"oval-button special-button\"\n                          ng-class=\"{active: !($ctrl.inactiveColonies() || $ctrl.randomColonies()),\n                                     unclickable: !$ctrl.isHost()}\">\n                            {{$ctrl.colonyLabel()}}\n                        </div>\n                    </div>\n                    <div\n                      id=\"shelter-selector\"\n                      class=\"special-selector\"\n                      ng-class=\"{clickable: $ctrl.isHost()}\"\n                      ng-click=\"$ctrl.toggleShelters()\"\n                      ng-if=\"$ctrl.shouldShowAdvancedRules\">\n                        <div class=\"special-card-container\">\n                            <div class=\"special-card-crop-wrapper\" ng-style=\"{'z-index': $index}\"\n                                ng-repeat=\"entry in $ctrl.sheltersCards()\">\n                                <div class=\"table-kingdom-card\">\n                                    <anonymous-card\n                                        card-size=\"$ctrl.cardSizeMini\"\n                                        card-name=\"entry.card\">\n                                    </anonymous-card>\n                                </div>\n                            </div>\n                        </div>\n                        <div class=\"special-random-symbol\" ng-if=\"$ctrl.randomShelters()\"></div>\n                        <div \n                          class=\"oval-button special-button\"\n                          ng-class=\"{active: $ctrl.forceShelters(),\n                                     unclickable: !$ctrl.isHost()}\">\n                            {{$ctrl.shelterLabel()}}\n                        </div>\n                    </div>\n                </div>\n                <div\n                    class=\"table-toggle-container\"\n                    ng-if=\"!$ctrl.showReplay() && $ctrl.shouldShowAdvancedRules\">\n                    <div class=\"toggle-label\">\n                        {{$ctrl.listsLabel}}\n                    </div>\n                    <div class=\"user-pref-separator\"></div>\n                    <div class=\"multibutton\">\n                        <div\n                            class=\"multibutton-inner unselectable\"\n                            ng-repeat=\"l in $ctrl.cardLists\"\n                            ng-click=\"$ctrl.toggle($index)\"\n                            ng-class=\"{active: $ctrl.listActive($index),\n                                       unclickable: !$ctrl.isHost(),\n                                       clickable: $ctrl.isHost()}\">\n                            {{l.text}}\n                        </div>\n                    </div>\n                </div>\n                <div\n                  class=\"table-toggle-container\"\n                  ng-if=\"!$ctrl.showReplay() && $ctrl.shouldShowAdvancedRules\">\n                    <div class=\"toggle-label\">\n                        {{$ctrl.getCardPoolLabel()}}\n                    </div>\n                    <div class=\"user-pref-separator\"></div>\n                    <hold-button class=\"minus-button pref-button\" shift-action=\"$ctrl.shiftCardPool\" shift-amount=\"-1\"></hold-button>\n                    <input \n                      class=\"numeric-button\"\n                      type=\"number\"\n                      autocomplete=\"off\" \n                      min=\"{{$ctrl.cardPoolMin}}\"\n                      max=\"{{$ctrl.cardPoolMax}}\"\n                      step=\"1\" \n                      ng-change=\"$ctrl.updateCardPool()\"\n                      ng-model=\"$ctrl.cardPool\"/>\n                    <hold-button class=\"plus-button pref-button\" shift-action=\"$ctrl.shiftCardPool\" shift-amount=\"1\"></hold-button>\n                </div>\n                <div\n                    class=\"table-replay-container\"\n                    ng-show=\"$ctrl.showReplay()\">\n                    <div class=\"toggle-label\">\n                        {{$ctrl.getReplayIdText()}}\n                    </div>\n                    <input\n                        id=\"table-replay-id\"\n                        type=\"text\"\n                        ng-keyup=\"$ctrl.scrub($event)\"\n                        class=\"table-replay-input\"\n                        ng-change=\"$ctrl.sanitizeReplay()\"\n                        ng-model=\"$ctrl.replayId\">\n                    </input>\n                </div>\n                <div\n                    class=\"table-replay-container\"\n                    ng-if=\"$ctrl.showReplay()\">\n                    <div class=\"toggle-label\">\n                        {{$ctrl.getDecisionText()}}\n                    </div>\n                    <input\n                        id=\"table-replay-decision\"\n                        type=\"text\"\n                        ng-keyup=\"$ctrl.scrub($event)\"\n                        class=\"table-replay-input\"\n                        ng-change=\"$ctrl.sanitizeReplay()\"\n                        ng-model=\"$ctrl.replayDecision\">\n                    </input>\n                </div>\n                <div \n                    class=\"table-replay-buttons\"\n                    ng-if=\"$ctrl.showReplay()\">\n                    <div class=\"oval-button unselectable\"\n                         ng-if=\"$ctrl.isHost()\"\n                         ng-click=\"$ctrl.loadReplay()\"\n                         ng-class=\"{clickable: $ctrl.isHost()}\">\n                        {{$ctrl.loadReplayLabel}}\n                    </div>\n                    <div class=\"oval-button unselectable\"\n                         ng-if=\"$ctrl.isHost()\"\n                         ng-click=\"$ctrl.loadFromEnd()\"\n                         ng-class=\"{clickable: $ctrl.isHost()}\">\n                        {{$ctrl.loadFromEndLabel}}\n                    </div>\n                </div>\n                <div class=\"replay-button oval-button unselectable\"\n                     ng-click=\"$ctrl.toggleReplay()\"\n                     ng-if=\"$ctrl.isHost()\"\n                     ng-class=\"{active: $ctrl.loadingReplay,\n                                clickable: $ctrl.isHost()}\">\n                    {{$ctrl.loadGameLabel}}\n                </div>\n                <div class=\"clear-button oval-button unselectable\"\n                     ng-click=\"$ctrl.clearKingdom()\"\n                     ng-if=\"$ctrl.isHost()\"\n                     ng-class=\"{clickable: $ctrl.isHost()}\">\n                    {{$ctrl.clearKingdomLabel}}\n                </div>\n            </div>\n            "
});