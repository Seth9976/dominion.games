"use strict";

webclient.component('tablePersonLine', {
    bindings: {
        id: "<",
        isSpec: "<",
        originalPlayer: "<"
    },
    controller: ['tableService', 'meta', 'relations', '$element', function(tableService, meta, relations, $element) {
        var self = this;
        if (self.isSpec) self.name = tableService.getSpectatorNameById(self.id);
        else {
            // This works for bots too - directly looking for id doesn't work.
            var being = tableService.getBeings().find(function(b) {
                return b.id === self.id;
            });
            self.name = being.name;
        }
        self.originalPlayerLabel = function() {
            return getPhrase(Phrases.ORIGINAL_PLAYER) + ": " + self.originalPlayer.name;
        };

        self.selected = false;
        self.grabY = 0;

        self.select = function(e) {
            if (tableService.heroIsHost() && !self.isSpec) {
                self.selected = true;
                self.grabY = $element[0].querySelector(".table-person-line").getBoundingClientRect().top - e.clientY;
                moveLine(e);
                setTimeout(function() {
                    document.querySelector(".participant-list-content").className += " active";
                }, 0);

                lines = document.querySelectorAll(".table-person-line.fake, .table-person-line.empty");
                if (lines) {
                    var _iteratorNormalCompletion = true;
                    var _didIteratorError = false;
                    var _iteratorError = undefined;

                    try {
                        for (var _iterator = lines[Symbol.iterator](), _step; !(_iteratorNormalCompletion = (_step = _iterator.next()).done); _iteratorNormalCompletion = true) {
                            var line = _step.value;

                            line.className += " shifted";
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
            }
        };

        var moveLine = function moveLine(e) {
            var boxTop = document.querySelector(".participant-list-content").getBoundingClientRect().top;
            var lineHeight = $element[0].querySelector(".table-person-line").getBoundingClientRect().height;
            $element[0].querySelector(".table-person-line").style.top = e.clientY + self.grabY - boxTop + lineHeight + "px";
            var actualTop = $element[0].querySelector(".table-person-line").getBoundingClientRect().top;

            var lines = document.querySelectorAll(".table-person-line:not(.fake):not(.empty)");
            if (lines) {
                var _iteratorNormalCompletion2 = true;
                var _didIteratorError2 = false;
                var _iteratorError2 = undefined;

                try {
                    for (var _iterator2 = lines[Symbol.iterator](), _step2; !(_iteratorNormalCompletion2 = (_step2 = _iterator2.next()).done); _iteratorNormalCompletion2 = true) {
                        var line = _step2.value;

                        if (line.className.includes(" shifted")) {
                            if (actualTop > line.getBoundingClientRect().top) {
                                line.className = line.className.replace(" shifted", "");
                            }
                        } else {
                            if (actualTop < line.getBoundingClientRect().top) {
                                line.className += " shifted";
                            }
                        }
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
            }
        };

        document.addEventListener("mouseup", function() {
            if (self.selected) {
                self.selected = false;
                document.querySelector(".participant-list-content").className = "participant-list-content";
                $element[0].querySelector(".table-person-line").style.top = "";
                var shiftCount = 0;
                var _lines = document.querySelectorAll(".table-person-line");
                if (_lines) {
                    _lines.forEach(function(l) {
                        if (!l.className.includes(" shifted")) {
                            shiftCount++;
                        }
                        l.className = l.className.replace(" shifted", "");
                    });
                }

                var order = tableService.getRuleValue(TableRuleIds.PLAYER_ORDER);
                if (order.players.length == 0) {
                    // Avoid unnecessarily de-randomizing order
                    if (tableService.getBeings()[shiftCount - 1].id == self.id) return;
                    var _iteratorNormalCompletion3 = true;
                    var _didIteratorError3 = false;
                    var _iteratorError3 = undefined;

                    try {
                        for (var _iterator3 = tableService.getBeings()[Symbol.iterator](), _step3; !(_iteratorNormalCompletion3 = (_step3 = _iterator3.next()).done); _iteratorNormalCompletion3 = true) {
                            var p = _step3.value;

                            order.players.push(new OrderedPlayer(p, order.players.length));
                        }
                    } catch (err) {
                        _didIteratorError3 = true;
                        _iteratorError3 = err;
                    } finally {
                        try {
                            if (!_iteratorNormalCompletion3 && _iterator3.return) {
                                _iterator3.return();
                            }
                        } finally {
                            if (_didIteratorError3) {
                                throw _iteratorError3;
                            }
                        }
                    }
                }
                var orderedPlayer = order.players.find(function(p) {
                    return p.namedId.id === self.id;
                });
                if (orderedPlayer !== null) {
                    var initialIndex = orderedPlayer.order;

                    order.players.forEach(function(p) {
                        if (p.order > initialIndex) {
                            p.order--;
                        }
                        if (p.order >= shiftCount - 1) {
                            p.order++;
                        }
                    });
                    orderedPlayer.order = shiftCount - 1;

                    tableService.changeRule(new TableRule(TableRuleIds.PLAYER_ORDER, order));
                }
            }
        });

        document.addEventListener("mousemove", function(e) {
            if (self.selected) {
                moveLine(e);
            }
        });

        var isMe = meta.getMyId() === self.id;
        self.readyCursor = isMe ? "pointer" : "default";
        self.isHost = function() {
            return tableService.isHost(self.id);
        };
        self.iAmHost = function() {
            return tableService.isHost(meta.getMyId());
        };
        self.getReadyStatus = function() {
            return tableService.isBot(self.id) || tableService.isReady(self.id);
        };
        self.ready = function() {
            if (isMe) {
                if (self.getReadyStatus()) {
                    tableService.notReady();
                } else {
                    tableService.ready();
                }
            }
        };
        var readyText = function readyText() {
            return self.getReadyStatus() ? LANGUAGE.getPhrase[Phrases.READY] : LANGUAGE.getPhrase[Phrases.NOT_READY];
        };
        var kickText = function kickText() {
            return LANGUAGE.getPhrase[Phrases.KICK];
        };

        self.isPlayer = tableService.isPlayer(self.id);
        self.isBot = tableService.isBot(self.id);
        self.shouldShowKick = function() {
            return tableService.heroIsHost() && self.id !== meta.getMyId();
        };
        self.kick = function() {
            self.hideTooltip();
            tableService.kick(self.id);
        };
        self.showOrder = function() {
            return self.iAmHost() && tableService.getRuleValue(TableRuleIds.PLAYER_ORDER).players.length > 0;
        };
        self.showOrderUp = function() {
            var order = tableService.getRuleValue(TableRuleIds.PLAYER_ORDER);
            var orderedPlayer = order.players.find(function(p) {
                return p.namedId.id === self.id;
            });
            if (isUndefined(orderedPlayer)) return false;
            return orderedPlayer.order > 0;
        };
        self.showOrderDown = function() {
            var order = tableService.getRuleValue(TableRuleIds.PLAYER_ORDER);
            var orderedPlayer = order.players.find(function(p) {
                return p.namedId.id === self.id;
            });
            if (isUndefined(orderedPlayer)) return false;
            return orderedPlayer.order < order.players.length - 1;
        };
        self.shiftOrder = function(shift) {
            var order = tableService.getRuleValue(TableRuleIds.PLAYER_ORDER);
            var orderedPlayer = order.players.find(function(p) {
                return p.namedId.id === self.id;
            });
            if (orderedPlayer !== null) {
                var initialIndex = orderedPlayer.order;

                order.players.forEach(function(p) {
                    if (p.order > initialIndex) {
                        p.order--;
                    }
                    if (p.order >= initialIndex + shift) {
                        p.order++;
                    }
                });
                orderedPlayer.order = initialIndex + shift;

                tableService.changeRule(new TableRule(TableRuleIds.PLAYER_ORDER, order));
            }
        };

        self.isOtherPerson = meta.getMyId() !== self.id && !tableService.isBot(self.id);
        self.isBlacklisted = function() {
            return relations.isBlacklisted(self.id);
        };
        self.isFollowing = function() {
            return relations.isFollowing(self.id);
        };
        self.isFollowed = function() {
            return relations.isFollowed(self.id);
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

        var setTooltip = function setTooltip(iconClass) {
            var boundingBox = $element[0].querySelector(iconClass).getBoundingClientRect();
            var iconOffset = $element[0].querySelector(iconClass).offsetWidth / 2;
            var tooltipOffset = document.getElementById("tooltip").offsetWidth / 2;
            document.getElementById("tooltip").style.top = boundingBox.top + "px";
            document.getElementById("tooltip").style.left = boundingBox.left + iconOffset - tooltipOffset + "px";
        };
        self.showTooltip = function(tooltip) {
            return showTooltip($element, tooltip);
        };
        self.hideTooltip = hideTooltip;
        self.tooltips = {
            BOT: new Tooltip(".table-bot-indicator", LANGUAGE.getPhrase[Phrases.BOT]),
            HOST: new Tooltip(".table-host-indicator", LANGUAGE.getPhrase[Phrases.HOST]),
            READY: new Tooltip(".table-ready-indicator", undefined, readyText),
            FRIEND: new Tooltip(".table-friend-icon", undefined, friendText),
            BLACKLIST: new Tooltip(".table-blacklist-icon", undefined, blacklistText),
            KICK: new Tooltip(".table-kick-icon", undefined, kickText)
        };
    }],
    template: "\n            <div\n                class=\"table-person-line\"\n                ng-class=\"{intangible: $ctrl.selected, 'person-draggable': $ctrl.iAmHost()}\">\n                <div\n                    class=\"table-person-name\"\n                    ng-mousedown=\"$ctrl.select($event)\">\n                    <div class=\"table-person-name-inner\" ng-class=\"{expanded: !$ctrl.originalPlayer}\">\n                        {{$ctrl.name}}\n                    </div>\n                    <div class=\"table-person-original-name\" ng-if=\"$ctrl.originalPlayer\">\n                        {{$ctrl.originalPlayerLabel()}}\n                    </div>\n                </div>\n                <div\n                    class=\"table-order-container\"\n                    ng-if=\"$ctrl.showOrder()\">\n                    <div class=\"table-order-up\" ng-if=\"$ctrl.showOrderUp()\" ng-click=\"$ctrl.shiftOrder(-1)\"></div>\n                    <div class=\"table-order-down\" ng-if=\"$ctrl.showOrderDown()\" ng-click=\"$ctrl.shiftOrder(1)\"></div>\n                </div>\n                <div\n                    class=\"table-bot-indicator\"\n                    ng-if=\"$ctrl.isBot\"\n                    ng-mouseover=\"$ctrl.showTooltip($ctrl.tooltips['BOT'])\"\n                    ng-mouseleave=\"$ctrl.hideTooltip()\">\n                </div>\n                <div\n                    class=\"table-host-indicator\"\n                    ng-if=\"$ctrl.isHost()\"\n                    ng-mouseover=\"$ctrl.showTooltip($ctrl.tooltips['HOST'])\"\n                    ng-mouseleave=\"$ctrl.hideTooltip()\">\n                </div>\n                <div \n                    class=\"table-ready-indicator\"\n                    ng-class=\"{active: $ctrl.getReadyStatus()}\"\n                    ng-style=\"{cursor: $ctrl.readyCursor}\"\n                    ng-if=\"!$ctrl.isSpec\"\n                    ng-click=\"$ctrl.ready()\"\n                    ng-mouseover=\"$ctrl.showTooltip($ctrl.tooltips['READY'])\"\n                    ng-mouseleave=\"$ctrl.hideTooltip()\">\n                </div>\n                <div\n                    class=\"table-friend-icon\"\n                    ng-if=\"$ctrl.isOtherPerson\"\n                    ng-click=\"$ctrl.friend()\"\n                    ng-class=\"{following: $ctrl.isFollowing(),\n                               followed: $ctrl.isFollowed()}\"\n                    ng-mouseover=\"$ctrl.showTooltip($ctrl.tooltips['FRIEND'])\"\n                    ng-mouseleave=\"$ctrl.hideTooltip()\">\n                </div>\n                <div\n                    class=\"table-blacklist-icon\"\n                    ng-if=\"$ctrl.isOtherPerson\"\n                    ng-click=\"$ctrl.blacklist()\"\n                    ng-class=\"{active: $ctrl.isBlacklisted()}\"\n                    ng-mouseover=\"$ctrl.showTooltip($ctrl.tooltips['BLACKLIST'])\"\n                    ng-mouseleave=\"$ctrl.hideTooltip()\">\n                </div>\n                <div\n                    class=\"table-kick-icon\"\n                    ng-if=\"$ctrl.shouldShowKick()\"\n                    ng-click=\"$ctrl.kick()\"\n                    ng-mouseover=\"$ctrl.showTooltip($ctrl.tooltips['KICK'])\"\n                    ng-mouseleave=\"$ctrl.hideTooltip()\">\n                </div>\n            </div>"
});