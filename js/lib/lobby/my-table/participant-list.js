"use strict";

webclient.directive('scrollSensitive', function() {
    return {
        link: function link(scope, element) {
            angular.element(element).bind("scroll", function() {
                scope.$root.$digest();
            });
        }
    };
});

webclient.component("participantList", {
    bindings: {
        expanded: "="
    },
    controller: ['tableService', '$element', '$scope', 'playerOrder', function(tableService, $element, $scope, playerOrder) {
        var self = this;

        self.isHost = function() {
            return tableService.heroIsHost();
        };
        self.getSpectatorText = function() {
            return getPhrase(Phrases.SPECTATORS) + " (" + self.getSpectatorIds().length.toString() + ")";
        };
        self.getPlayerText = function() {
            return getPhrase(Phrases.PLAYERS) + " (" + getPlayerCount() + "/" + getSlotCount() + ")";
        };

        self.getPlayerIds = function() {
            return tableService.hasTable() ? tableService.getBeings().map(function(b) {
                return b.id;
            }) : [];
        };
        var getPlayerCount = function getPlayerCount() {
            return tableService.hasTable() ? tableService.getBeings().length : 0;
        };
        var getSlotCount = function getSlotCount() {
            return tableService.hasTable() ? tableService.getRuleValue(TableRuleIds.MAX_PLAYERS) : 0;
        };
        self.getSpectatorIds = function() {
            return tableService.getSpectatorIds();
        };

        self.getOrder = function(id, index) {
            if (tableService.hasTable()) {
                var order = tableService.getRuleValue(TableRuleIds.PLAYER_ORDER);
                if (order.players.length > 0) {
                    var orderedPlayer = order.players.find(function(p) {
                        return p.namedId.id === id;
                    });
                    if (orderedPlayer) return orderedPlayer.order;
                }
            }
            return index;
        };
        self.getEmptyOrder = function(i) {
            return getPlayerCount() + i;
        };

        self.showAddSlot = function() {
            return tableService.heroIsHost() && getSlotCount() < 6;
        };
        self.emptySlotCount = function() {
            return getSlotCount() - getPlayerCount();
        };
        self.addSlot = function() {
            var n = getSlotCount();
            var rule = new TableRule(TableRuleIds.MAX_PLAYERS, n + 1);
            tableService.changeRule(rule);
            rule = new TableRule(TableRuleIds.MIN_PLAYERS, n + 1);
            tableService.changeRule(rule);
        };

        var setTooltip = function setTooltip(iconClass) {
            var boundingBox = $element[0].querySelector(iconClass).getBoundingClientRect();
            var iconOffset = $element[0].querySelector(iconClass).offsetWidth / 2;
            var tooltipOffset = document.getElementById("tooltip").offsetWidth / 2;
            document.getElementById("tooltip").style.top = boundingBox.top - boundingBox.height / 2 + "px";
            document.getElementById("tooltip").style.left = boundingBox.left + iconOffset - tooltipOffset + "px";
        };
        self.tooltip = function(type) {
            document.getElementById("tooltip").className = "table-tooltip";
            document.getElementById("tooltip").innerHTML = LANGUAGE.getLobbyTexts['ADD_SLOT'];
            setTooltip(".table-add-slot-icon");
        };
        self.hideTooltip = function() {
            document.getElementById("tooltip").className = "table-tooltip hidden";
        };

        self.toggleLabel = LANGUAGE.getLobbyTexts['RANDOMIZE_PLAYER_ORDER'];
        self.isRandomized = function() {
            return tableService.hasTable() ? tableService.getRuleValue(TableRuleIds.PLAYER_ORDER).players.length == 0 : false;
        };
        self.toggleRandomize = function() {
            if (self.isHost()) {
                var order = void 0;
                if (self.isRandomized()) {
                    order = tableService.getRuleValue(TableRuleIds.PLAYER_ORDER);
                    if (order.players.length == 0) {
                        var _iteratorNormalCompletion = true;
                        var _didIteratorError = false;
                        var _iteratorError = undefined;

                        try {
                            for (var _iterator = tableService.getBeings()[Symbol.iterator](), _step; !(_iteratorNormalCompletion = (_step = _iterator.next()).done); _iteratorNormalCompletion = true) {
                                var p = _step.value;

                                order.players.push(new OrderedPlayer(p, order.players.length));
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
                    }
                } else {
                    order = new PlayerOrder();
                }
                tableService.changeRule(new TableRule(TableRuleIds.PLAYER_ORDER, order));
            }
        };

        self.replayPlayers = function() {
            return self.isRandomized() ? [] : tableService.getRuleValue(TableRuleIds.REPLAY_INSTRUCTIONS).playerList;
        };

        var scrolledFar = function scrolledFar() {
            var label = document.querySelector(".participant-list-content > .participant-list-label");
            if (label) {
                var bottom = label.getBoundingClientRect().bottom;
                return bottom < document.querySelector(".participant-list-content").getBoundingClientRect().top;
            } else {
                return false;
            }
        };
        self.getTitleText = function() {
            return scrolledFar() ? self.getSpectatorText() : self.getPlayerText();
        };

        $scope.$on(Events.TABLE_RULE_CHANGED, function(e, r) {
            if (r.rule.id === TableRuleIds.REPLAY_INSTRUCTIONS) {
                var playerCount = r.rule.value.playerList.length;
                if (getSlotCount() < playerCount) {
                    var rule = new TableRule(TableRuleIds.MAX_PLAYERS, playerCount);
                    tableService.changeRule(rule);
                    rule = new TableRule(TableRuleIds.MIN_PLAYERS, playerCount);
                    tableService.changeRule(rule);
                } else if (getSlotCount() > playerCount) {
                    var changeAmount = Math.max(playerCount, getPlayerCount());
                    var _rule = new TableRule(TableRuleIds.MAX_PLAYERS, changeAmount);
                    tableService.changeRule(_rule);
                    _rule = new TableRule(TableRuleIds.MIN_PLAYERS, changeAmount);
                    tableService.changeRule(_rule);
                }
            }
        });
    }],
    template: "\n            <div\n              class=\"fieldset-div table-fieldset participant-list unselectable\"\n              ng-class=\"{expanded: $ctrl.expanded}\">\n                <div class=\"fieldset-title\">\n                    {{$ctrl.getTitleText()}}\n                </div>\n                <div scroll-sensitive class=\"participant-list-content\">\n                    <table-person-line\n                        ng-repeat=\"i in $ctrl.getPlayerIds()\"\n                        id=\"i\"\n                        is-spec=\"false\"\n                        ng-style=\"{order: $ctrl.getOrder(i, $index)}\"\n                        original-player=\"$ctrl.replayPlayers()[$ctrl.getOrder(i, $index)]\">\n                    </table-person-line>\n                    <table-empty-slot\n                        ng-repeat=\"i in [].constructor($ctrl.emptySlotCount()) track by $index\"\n                        index=\"$index + $ctrl.getPlayerCount()\"\n                        ng-style=\"{order: $ctrl.getEmptyOrder($index)}\"\n                        original-player=\"$ctrl.replayPlayers()[$ctrl.getEmptyOrder($index)]\">\n                    </table-empty-slot>\n                    <div\n                        class=\"table-person-line fake\"\n                        ng-if=\"$ctrl.showAddSlot()\"\n                        ng-click=\"$ctrl.addSlot()\">\n                        <div\n                            class=\"table-add-slot-icon\"\n                            ng-mouseover=\"$ctrl.tooltip()\"\n                            ng-mouseleave=\"$ctrl.hideTooltip()\">\n                        </div>\n                    </div>\n                    <div\n                        class=\"participant-list-label\"\n                        ng-if=\"$ctrl.getSpectatorIds().length > 0\">\n                        {{$ctrl.getSpectatorText()}}\n                    </div>\n                    <table-person-line\n                        class=\"spectator\"\n                        ng-repeat=\"i in $ctrl.getSpectatorIds()\"\n                        id=\"i\"\n                        is-spec=\"true\">\n                    </table-person-line>\n                </div>\n\n                <div class=\"table-toggle-container\">\n                    <div class=\"toggle-label\">\n                        {{$ctrl.toggleLabel}}\n                    </div>\n                    <div\n                      class=\"switch-button\"\n                      ng-class=\"{active: $ctrl.isRandomized(),\n                                 clickable: $ctrl.isHost()}\"\n                      ng-click=\"$ctrl.toggleRandomize()\">\n                        <div class=\"switch-button-slider\"></div>\n                    </div>\n                </div>\n            </div>\n            "
});