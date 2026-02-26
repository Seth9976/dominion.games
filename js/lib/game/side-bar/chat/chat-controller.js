"use strict";

// chat-display uses flex-direction: column-reverse, so scrollTop = 0
// means we're at the bottom (newest messages). Chrome may report
// negative scrollTop values for column-reverse containers.

function chatScrollToBottom($scope) {
    Array.from(document.getElementsByClassName("chat-display")).forEach(function(chatElement) {
        try {
            var shouldScrollToBottom = Math.abs(chatElement.scrollTop) <= 120;
            $scope.$digest();
            if (shouldScrollToBottom) chatElement.scrollTo(0, 0);
        } catch (e) {
            // pass
        }
    });
}

function chatForceScrollToBottom() {
    Array.from(document.getElementsByClassName("chat-display")).forEach(function(chatElement) {
        try {
            chatElement.scrollTo(0, 0);
        } catch (e) {
            // pass
        }
    });
}

webclient.component("gameChat", {
    controller: ["game", "meta", "connection", "chat", "serverMessenger", "tableService", "$scope", "$element", function(game, meta, connection, chat, serverMessenger, tableService, $scope, $element) {
        var _this = this;

        game.chatView = this;

        var self = this;
        self.chat = chat;
        self.height = 0;
        self.top = 0;
        self.digest = function() {
            return safeDigest($scope);
        };

        self.showing = game.optionsModel.chatMode > 0;
        self.shouldShowToggle = tableService.heroIsPlayer;
        self.showToggleFailMessage = false;
        self.toggleLabel = LANGUAGE.getTableRule[TableRuleIds.PLAYERS_CAN_SEE_SPECTATOR_CHAT];
        self.toggleFailMessage = "Only the host can turn this on.";
        self.getSpecChatVisible = function() {
            return self.playersSeeSpecChat;
        };
        self.playersSeeSpecChat = game.optionsModel.tableOptions.playersSeeSpecChat;
        self.getPlayersSeeSpecChat = function() {
            return self.playersSeeSpecChat;
        };
        game.optionsModel.panelRendered();

        $scope.$on(Events.GAME_MODEL_CREATED, function() {
            game.specView = _this;
            game.optionsModel.panelRendered();
        });

        self.getMessageText = function() {
            var key = Phrases.MESSAGE;
            if (!game.optionsModel.tableOptions.playersSeeSpecChat) key = tableService.heroIsPlayer() ? Phrases.MESSAGE_PLAYERS : Phrases.MESSAGE_SPECTATORS;
            return getPhrase(key);
        };

        var toggleTimeout = null;
        self.toggleSpecChat = function() {
            var tableId = tableService.getTableId();
            var rule = new TableRule(TableRuleIds.PLAYERS_CAN_SEE_SPECTATOR_CHAT, !self.playersSeeSpecChat);
            self.playersSeeSpecChat = !self.playersSeeSpecChat;
            serverMessenger.changeTableRule(tableId, rule);
            tableService.changeRule(rule);

            /* After delay, resync playersSeeSpecChat with reality, if the change
               failed for some reason. */
            if (toggleTimeout) {
                clearTimeout(toggleTimeout);
                toggleTimeout = null;
            }
            toggleTimeout = setTimeout(function() {
                if (self.playersSeeSpecChat !== game.optionsModel.tableOptions.playersSeeSpecChat) {
                    self.playersSeeSpecChat = game.optionsModel.tableOptions.playersSeeSpecChat;
                    self.showToggleFailMessage = true;
                    setTimeout(function() {
                        self.showToggleFailMessage = false;
                        $scope.$digest();
                    }, 3000);
                    $scope.$digest();
                }
            }, 1000);
        };

        $scope.$on(Events.CHAT_MESSAGE_PROCESSED, function() {
            chatScrollToBottom($scope);
        });
        $scope.$$postDigest(chatForceScrollToBottom);

        self.sendChat = function() {
            var message = self.chat.message;
            if (message === "") return;
            if (message === "/undo") {
                game.logModel.logView.showingUndos = true;
            } else if (message.match(/\/undo (\d+)/) !== null) {
                var depth = message.match(/\/undo (\d+)/)[1];
                game.metaGameModel.quickUndo(parseInt(depth));
            } else {
                var receiver = meta.getTableIdString();
                serverMessenger.chatMessage(receiver, meta.model.getSender(), self.chat.message);
            }
            self.chat.message = "";
        };

        var THRESHOLD = 32;
        var cursorLock = false;
        self.cursorStyle = "initial";
        var mouseMoveHandler = function mouseMoveHandler(offsetX, offsetY) {
            if (cursorLock) return;
            if (offsetY < THRESHOLD) self.cursorStyle = "row-resize";
            else self.cursorStyle = "initial";
        };
        var mouseDownHandler = function mouseDownHandler(offsetX, offsetY) {
            if (offsetY < THRESHOLD) {
                self.cursorStyle = "row-resize";
                cursorLock = true;
                var moveListener = function moveListener(clientX, clientY) {
                    var shiftedY = clientY;
                    var weight = (shiftedY - (game.specView.showing ? 0.2 * window.innerHeight : 0)) / (0.96 * (game.specView.showing ? 0.8 : 1) * window.innerHeight);
                    weight = Math.min(1, Math.max(0, weight));
                    game.optionsModel.logWeight = 100 * weight;
                    game.optionsModel.chatWeight = 100 * (1 - weight);
                    game.optionsModel.updatePanelHeights();
                };

                var _mouseMoveHandler = function _mouseMoveHandler(e) {
                    return moveListener(e.clientX, e.clientY);
                };
                var touchMoveHandler = function touchMoveHandler(e) {
                    return moveListener(e.touches[0].clientX, e.touches[0].clientY);
                };

                var dropListener = function dropListener() {
                    document.removeEventListener("mousemove", _mouseMoveHandler);
                    document.removeEventListener("touchmove", touchMoveHandler);
                    document.removeEventListener("mouseup", dropListener);
                    document.removeEventListener("touchend", dropListener);
                    document.removeEventListener("touchcancel", dropListener);
                    game.optionsModel.normalize();
                    cursorLock = false;
                    self.cursorStyle = "initial";
                };
                document.addEventListener("mousemove", _mouseMoveHandler);
                document.addEventListener("touchmove", touchMoveHandler);
                document.addEventListener("mouseup", dropListener);
                document.addEventListener("touchend", dropListener);
                document.addEventListener("touchcancel", dropListener);
            } else {
                self.cursorStyle = "initial";
            }
        };
        var containerNode = $element[0].getElementsByClassName("chat-container")[0];
        self.onmousemove = function(e) {
            return mouseMoveHandler(e.clientX - containerNode.getBoundingClientRect().x, e.clientY - containerNode.getBoundingClientRect().y);
        };
        self.onmousedown = function(e) {
            return mouseDownHandler(e.clientX - containerNode.getBoundingClientRect().x, e.clientY - containerNode.getBoundingClientRect().y);
        };
        self.ontouchmove = function(e) {
            return mouseMoveHandler(e.touches[0].clientX - containerNode.getBoundingClientRect().x, e.touches[0].clientY - containerNode.getBoundingClientRect().y);
        };
        self.ontouchstart = function(e) {
            return mouseDownHandler(e.touches[0].clientX - containerNode.getBoundingClientRect().x, e.touches[0].clientY - containerNode.getBoundingClientRect().y);
        };
    }],
    template: "\n            <div\n              class=\"chat-container\"\n              style=\"height: calc(var(--vh, 1vh) * {{$ctrl.height}}); top: calc(var(--vh, 1vh) * {{$ctrl.top}}); cursor: {{$ctrl.cursorStyle}};\"\n              ng-mousemove=\"$ctrl.onmousemove($event)\"\n              ng-mousedown=\"$ctrl.onmousedown($event)\"\n              ng-touchstart=\"$ctrl.ontouchstart($event)\">\n                <div class=\"game-chat\">\n                    <div class=\"spec-chat-toggle-container\" ng-show=\"$ctrl.shouldShowToggle()\">\n                        <div class=\"spec-chat-toggle-label\" ng-hide=\"$ctrl.showToggleFailMessage\">\n                            {{$ctrl.toggleLabel}}\n                        </div>\n                        <div class=\"spec-chat-toggle-fail\" ng-show=\"$ctrl.showToggleFailMessage\">\n                            {{$ctrl.toggleFailMessage}}\n                        </div>\n                        <div class=\"switch-button\" ng-class=\"{active: $ctrl.getPlayersSeeSpecChat()}\" ng-click=\"$ctrl.toggleSpecChat()\">\n                            <div class=\"switch-button-slider\"></div>\n                        </div>\n                    </div>\n                    <div class=\"chat-display\">\n                        <div class=\"chat-scroll-container\">\n                            <div ng-repeat=\"chatLine in $ctrl.chat.chatLines track by chatLine.id\">\n                                <div class=\"log-line\" style=\"color: {{chatLine.senderColor}}; font-weight: bold;\"\n                                    ng-if=\"chatLine.shouldShowSender\">{{chatLine.sender}}</div>\n                                <div class=\"log-line\" ng-class=\"{'chat-message': chatLine.isChatLine}\" style=\"color: {{chatLine.textColor}}; font-size: {{chatLine.size * 100}}%;\"\n                                    ng-if=\"chatLine.message.length > 0\">{{::chatLine.message}}</div>\n                            </div>\n                        </div>\n                    </div>\n                    <form ng-submit=\"$ctrl.sendChat()\">\n                        <input type=\"text\" id=\"game-chat-input\" class=\"game-chat-input\" placeholder=\"{{$ctrl.getMessageText()}}\"\n                               ng-model=\"$ctrl.chat.message\" autocomplete=\"do-not-autofill\"/>\n                    </form>\n                </div>\n            </div>\n    "
});

webclient.component("scoreChat", {
    controller: ["preferences", "meta", "connection", "chat", "serverMessenger", "tableService", "$scope", "$element", function(preferences, meta, connection, chat, serverMessenger, tableService, $scope, $element) {
        var self = this;
        self.chat = chat;

        self.showing = preferences.getUserPrefValue(UserPrefIds.CHAT_PANEL_WEIGHT) > 0;

        self.title = LANGUAGE.getLobbyTexts["CHAT"];
        self.shouldShowToggle = tableService.heroIsPlayer;
        self.showToggleFailMessage = false;
        self.toggleLabel = LANGUAGE.getTableRule[TableRuleIds.PLAYERS_CAN_SEE_SPECTATOR_CHAT];
        self.toggleFailMessage = "Only the host can turn this on.";
        self.getSpecChatVisible = function() {
            return playersSeeSpecChat;
        };
        var playersSeeSpecChat = tableService.getRuleValue(TableRuleIds.PLAYERS_CAN_SEE_SPECTATOR_CHAT);

        self.getMessageText = function() {
            var key = Phrases.MESSAGE;
            if (!playersSeeSpecChat) key = tableService.heroIsPlayer() ? Phrases.MESSAGE_PLAYERS : Phrases.MESSAGE_SPECTATORS;
            return getPhrase(key);
        };

        var toggleTimeout = null;
        self.toggleSpecChat = function() {
            var tableId = tableService.getTableId();
            var rule = new TableRule(TableRuleIds.PLAYERS_CAN_SEE_SPECTATOR_CHAT, !playersSeeSpecChat);
            playersSeeSpecChat = !playersSeeSpecChat;
            tableService.changeTableRule(tableId, rule);
            tableService.changeRule(rule);

            /* After delay, resync playersSeeSpecChat with reality, if the change
               failed for some reason. */
            if (toggleTimeout) {
                clearTimeout(toggleTimeout);
                toggleTimeout = null;
            }
            toggleTimeout = setTimeout(function() {
                if (playersSeeSpecChat !== tableService.getRuleValue(TableRuleIds.PLAYERS_CAN_SEE_SPECTATOR_CHAT)) {
                    console.log("playersSeeSpecChat was " + playersSeeSpecChat);
                    console.log("tableService.getRuleValue(TableRuleIds.PLAYERS_CAN_SEE_SPECTATOR_CHAT) was " + tableService.getRuleValue(TableRuleIds.PLAYERS_CAN_SEE_SPECTATOR_CHAT));
                    playersSeeSpecChat = tableService.getRuleValue(TableRuleIds.PLAYERS_CAN_SEE_SPECTATOR_CHAT);
                    console.log("playersSeeSpecChat is " + playersSeeSpecChat);
                    self.showToggleFailMessage = true;
                    setTimeout(function() {
                        self.showToggleFailMessage = false;
                        $scope.$digest();
                    }, 3000);
                    $scope.$digest();
                }
            }, 1000);
        };

        $scope.$on(Events.CHAT_MESSAGE_PROCESSED, function() {
            chatScrollToBottom($scope);
        });
        $scope.$$postDigest(chatForceScrollToBottom);

        self.sendChat = function() {
            var message = self.chat.message;
            if (message === "") return;
            var receiver = meta.getTableIdString();
            serverMessenger.chatMessage(receiver, meta.model.getSender(), self.chat.message);
            self.chat.message = "";
        };
    }],
    template: "\n            <div class=\"fieldset-div table-fieldset score-chat\">\n                <div class=\"fieldset-title unselectable\">\n                    {{$ctrl.title}}\n                </div>\n                <div class=\"score-chat\">\n                    <div class=\"spec-chat-toggle-container\" ng-show=\"$ctrl.shouldShowToggle()\">\n                        <div class=\"spec-chat-toggle-label\" ng-hide=\"$ctrl.showToggleFailMessage\">\n                            {{$ctrl.toggleLabel}}\n                        </div>\n                        <div class=\"spec-chat-toggle-fail\" ng-show=\"$ctrl.showToggleFailMessage\">\n                            {{$ctrl.toggleFailMessage}}\n                        </div>\n                        <div class=\"switch-button\" ng-class=\"{active: $ctrl.playersSeeSpecChat}\" ng-click=\"$ctrl.toggleSpecChat()\">\n                            <div class=\"switch-button-slider\"></div>\n                        </div>\n                    </div>\n                    <div class=\"chat-display\">\n                        <div class=\"chat-scroll-container\">\n                            <div ng-repeat=\"chatLine in $ctrl.chat.chatLines track by chatLine.id\">\n                                <div class=\"log-line\" style=\"color: {{chatLine.senderColor}}; font-weight: bold;\"\n                                    ng-if=\"chatLine.shouldShowSender\">{{chatLine.sender}}</div>\n                                <div class=\"log-line\" ng-class=\"{'chat-message': chatLine.isChatLine}\" style=\"color: {{chatLine.textColor}}; font-size: {{chatLine.size * 100}}%;\"\n                                    ng-if=\"chatLine.message.length > 0\">{{::chatLine.message}}</div>\n                            </div>\n                        </div>\n                    </div>\n                    <form ng-submit=\"$ctrl.sendChat()\">\n                        <input type=\"text\" class=\"game-chat-input\" placeholder=\"{{$ctrl.getMessageText()}}\"\n                               ng-model=\"$ctrl.chat.message\"/>\n                    </form>\n                </div>\n            </div>\n    "
});

webclient.component("specPanel", {
    controller: ["game", "tableService", "$scope", function(game, tableService, $scope) {
        var _this2 = this;

        game.specView = this;
        this.digest = function() {
            safeDigest($scope);
        };

        this.height = 0;
        this.top = 0;
        this.showing = false;
        this.beings = tableService.getBeings();
        this.getSpecIds = function() {
            return tableService.getSpectatorIds();
        };
        this.getPlayerZIndex = function(i) {
            return _this2.beings.length + _this2.getSpecIds().length - i;
        };
        this.getSpecZIndex = function(i) {
            return _this2.getSpecIds().length - i;
        };

        game.optionsModel.panelRendered();

        $scope.$on(Events.GAME_MODEL_CREATED, function() {
            game.specView = _this2;
            game.optionsModel.panelRendered();
        });
    }],
    template: "\n        <div class=\"spec-panel\" style=\"height: calc(var(--vh, 1vh) * {{$ctrl.height}}); top: calc(var(--vh, 1vh) * {{$ctrl.top}});\">\n            <div class=\"spec-list-container\">\n                <spec-list-line\n                    ng-repeat=\"b in $ctrl.beings\"\n                    style=\"z-index: {{$ctrl.getPlayerZIndex($index)}};\"\n                    being=\"b\"\n                    pid=\"b.id\">    \n                </spec-list-line>\n                <spec-list-line\n                    ng-repeat=\"p in $ctrl.getSpecIds()\"\n                    style=\"z-index: {{$ctrl.getSpecZIndex($index)}};\"\n                    pid=\"p\">\n                </spec-list-line>\n            </div>\n        </div>"
});