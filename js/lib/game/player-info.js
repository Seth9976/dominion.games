"use strict";

var _createClass = function() {
    function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
        }
    }
    return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
    };
}();

function _classCallCheck(instance, Constructor) {
    if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
    }
}

var PlayerInfoView = function() {
    function PlayerInfoView(player) {
        var _this = this;

        _classCallCheck(this, PlayerInfoView);

        this.node = document.createElement("player-info");
        this.rendered = false;

        this.topRowNode = document.createElement("player-info-top-row");
        this.node.appendChild(this.topRowNode);
        if (player.isHero) {
            this.topRowNode.classList.add("hero");
        }

        this.nameNode = document.createElement("player-info-name");
        this.nameNode.style.fontFamily = "Raleway";
        this.topRowNode.appendChild(this.nameNode);

        this.vpNode = document.createElement("player-info-vp");
        this.topRowNode.appendChild(this.vpNode);

        this.countersNode = document.createElement("player-info-counters");
        this.node.appendChild(this.countersNode);

        this.timeNode = document.createElement("player-info-time-container");
        this.countersNode.appendChild(this.timeNode);

        this.freeTimeNode = document.createElement("player-info-free-time");
        this.timeNode.appendChild(this.freeTimeNode);
        this.freeTimeNode.classList.add("player-info-time");
        this.freeTimeNode.classList.add("focus");
        this.freeTimeNode.classList.add("invisible");

        this.remainingTimeNode = document.createElement("player-info-remaining-time");
        this.timeNode.appendChild(this.remainingTimeNode);
        this.remainingTimeNode.classList.add("player-info-time");

        this.timeBarNode = document.createElement("player-info-time-bar-container");
        this.node.appendChild(this.timeBarNode);

        this.freeTimeBarNode = document.createElement("player-info-time-bar");
        this.timeBarNode.appendChild(this.freeTimeBarNode);
        this.freeTimeBarNode.classList.add("free");

        this.remainingTimeBarNode = document.createElement("player-info-time-bar");
        this.timeBarNode.appendChild(this.remainingTimeBarNode);
        this.remainingTimeBarNode.classList.add("remaining");

        this.player = player;
        this.views = [];
        this.reminderViews = [];
        this.resizeListener = function() {
            return _this.redraw();
        };
        window.addEventListener("resize", this.resizeListener);

        var vw = window.innerWidth / 100;
        var vh = window.innerHeight / 100;
        this.setDimensions(vw, vh);
    }

    _createClass(PlayerInfoView, [{
        key: "unload",
        value: function unload() {
            if (this.rendered && this.renderNode) {
                this.renderNode.removeChild(this.node);
            }
            this.node = null;
            this.rendered = false;
            window.removeEventListener("resize", this.resizeListener);
        }
    }, {
        key: "render",
        value: function render(node) {
            var _this2 = this;

            this.rendered = true;
            node.appendChild(this.node);
            this.renderNode = node;

            this.setCursor();

            this.node.onclick = function() {
                if (_this2.player.playerModel.opponents.length < 1) {
                    return;
                }

                if (_this2.player.isActiveOpponent) {
                    _this2.player.playerModel.hero = _this2.player;
                    _this2.player.state.game.heroOverride = _this2.player.playerId;
                } else if (!_this2.player.isHero) {
                    _this2.player.playerModel.activeOpponent = _this2.player;
                } else if (!_this2.player.isMe) {
                    _this2.player.playerModel.hero = _this2.player.playerModel.activeOpponent;
                    _this2.player.state.game.heroOverride = _this2.player.playerModel.hero;
                }
            };
            this.initializeCounters();
            this.updateReminders();
            this.redraw();
            this.redrawTimer();
        }
    }, {
        key: "setCursor",
        value: function setCursor() {
            if (this.player.playerModel.opponents.length > 0 && !(this.player.isMe && this.player.isHero)) {
                this.node.style.cursor = "pointer";
            } else {
                this.node.style.cursor = "default";
            }
        }
    }, {
        key: "setDimensions",
        value: function setDimensions(vw, vh) {
            this.width = 12.5 * vw;
            var timeBarsHeight = this.player.timerDisplayIsOn(TimerDisplayTypes.PLAYER_BAR, this.player.totalTime) ? TIME_BARS_HEIGHT : 0;
            var heroExtraHeight = this.player.isHero ? 0.5 : 0;
            this.height = (5.5 + heroExtraHeight + timeBarsHeight) * vh;
        }
    }, {
        key: "repositionCanvas",
        value: function repositionCanvas() {
            var vw = window.innerWidth / 100;
            var vh = window.innerHeight / 100;
            this.setDimensions(vw, vh);
            var x = 0;
            var timeBarsHeight = this.player.timerDisplayIsOn(TimerDisplayTypes.PLAYER_BAR, this.player.totalTime) ? TIME_BARS_HEIGHT : 0;
            var y = (79.5 - timeBarsHeight) * vh;
            if (!this.player.isHero) {
                y = (this.player.playerModel.opponents.indexOf(this.player) * (5.5 + timeBarsHeight) + 4) * vh;
            }

            this.node.style.position = "fixed";
            this.node.style.width = this.width + "px";
            this.node.style.height = this.height + "px";
            this.node.style.transform = "translateX(" + x + "px) translateY(" + y + "px)";
        }
    }, {
        key: "redrawBackground",
        value: function redrawBackground() {
            this.node.style.borderColor = this.player.color;
            this.redrawVP();
            this.redrawName();
            this.redrawCounters();
            this.redrawTimer();
        }
    }, {
        key: "redrawName",
        value: function redrawName() {
            var vh = window.innerHeight / 100;

            // This should really be 1.1 * vh, but we need a buffer to avoid overlap with VP for reasons I don't understand
            var width = this.width - this.vpNode.offsetWidth - 2.1 * vh;
            var height = this.player.isHero ? 3 * vh : 2.5 * vh;
            var bbox = new Rectangle(0, 0, width, height);
            this.nameNode.style.width = width + "px";
            this.nameNode.style.height = height + "px";
            fitTextInNode(this.player.name, this.nameNode, bbox);
        }
    }, {
        key: "redrawVP",
        value: function redrawVP() {
            var vh = window.innerHeight / 100;
            var size = 2.6 * vh;
            var vpCounter = this.player.counters.find(function(c) {
                return c.counterName === CounterNames.POINTS;
            });
            if (!isUndefined(vpCounter) && vpCounter.isVisible) {
                var view = this.views.find(function(v) {
                    return v.counter === vpCounter;
                });
                if (isUndefined(view)) {
                    view = new CounterView(vpCounter, true);
                    view.render(this.vpNode);
                    this.views.push(view);
                }
                view.reposition(new Rectangle(0, 0, size, size));
            }
        }
    }, {
        key: "redrawCounters",
        value: function redrawCounters() {
            var vh = window.innerHeight / 100;
            var size = 2.6 * vh;
            this.views.filter(function(v) {
                return v.node !== null && v.counter.counterName !== CounterNames.POINTS;
            }).forEach(function(view) {
                view.reposition(new Rectangle(0, 0, size, size));
                if (view.counter.value > 0) {
                    view.node.classList.remove("invisible");
                } else {
                    view.node.classList.add("invisible");
                }
            });
            this.reminderViews.forEach(function(view) {
                view.reposition(new Rectangle(0, 0, size, size));
            });

            var projectsBought = this.player.boughtProjects.length;
            this.reminderViews.filter(function(view) {
                return view instanceof ProjectCubeView;
            }).forEach(function(v, i) {
                v.reposition(new Rectangle(0, 0, size, size));
                if (i < projectsBought) v.node.classList.add("invisible");
                else v.node.classList.remove("invisible");
            });
        }
    }, {
        key: "redrawTimer",
        value: function redrawTimer() {
            if (!this.player.timerInfoInitialized) {
                return;
            }

            if (this.player.timerDisplayIsOn(TimerDisplayTypes.PLAYER_BAR, this.player.totalTime)) {
                this.timeNode.classList.remove("invisible");
                this.timeBarNode.classList.remove("invisible");
                this.countersNode.classList.add("bar-timer-on");
            } else {
                this.timeNode.classList.add("invisible");
                this.timeBarNode.classList.add("invisible");
                this.countersNode.classList.remove("bar-timer-on");
                return;
            }
            this.freeTimeNode.innerText = formatFreeTime(this.player.freeTime);
            this.remainingTimeNode.innerText = formatTime(this.player.totalTime);

            this.remainingTimeNode.classList.remove("normal");
            this.remainingTimeNode.classList.remove("low");
            this.remainingTimeNode.classList.remove("very-low");
            this.remainingTimeBarNode.classList.remove("normal");
            this.remainingTimeBarNode.classList.remove("low");
            this.remainingTimeBarNode.classList.remove("very-low");

            this.freeTimeBarNode.style.width = 0;

            this.remainingTimeBarNode.style.width = this.player.totalTime > 0 ? 100 * this.player.totalTime / this.player.getTimerSetting(TimeSettingsParameters.MAXIMUM_TIME) + "%" : 0;

            var remainingClass = "normal";
            if (this.player.totalTime < this.player.getTimerSetting(TimeSettingsParameters.VERY_LOW_THRESHOLD)) {
                remainingClass = "very-low";
            } else if (this.player.totalTime < this.player.getTimerSetting(TimeSettingsParameters.LOW_THRESHOLD)) {
                remainingClass = "low";
            }

            this.remainingTimeNode.classList.add(remainingClass);
            this.remainingTimeBarNode.classList.add(remainingClass);

            if (timerDecisionDisplayOnValue === true && this.player.timeTicking && this.player.freeTime > 0) {
                this.freeTimeBarNode.style.width = 100 * this.player.freeTime / this.player.freeTimeStartedAt + "%";
                this.freeTimeNode.classList.remove("invisible");
                this.remainingTimeNode.classList.remove("focus");
            } else {
                this.freeTimeNode.classList.add("invisible");
                this.remainingTimeNode.classList.add("focus");
            }
        }
    }, {
        key: "initializeCounters",
        value: function initializeCounters() {
            var _this3 = this;

            this.views = [];

            var projectsInKingdom = this.player.state.cards.filter(function(c) {
                return c.cardName.isProject();
            }).length;
            for (var i = 0; i < Math.min(2, projectsInKingdom); i++) {
                var cubeView = new ProjectCubeView(this.player);
                this.reminderViews.push(cubeView);
                cubeView.render(this.countersNode);
            }

            var counterNames = [CounterNames.VP_TOKENS, CounterNames.DEBT, CounterNames.PIRATE_STRIKES, CounterNames.VILLAGERS, CounterNames.COFFERS, CounterNames.FAVORS];
            counterNames.forEach(function(counterName) {
                var counter = _this3.player.getCounter(counterName);
                if (!isUndefined(counter)) {
                    var counterView = new CounterView(counter);
                    _this3.views.push(counterView);
                    counterView.render(_this3.countersNode);
                }
            });
        }
    }, {
        key: "updateReminders",
        value: function updateReminders() {
            var _this4 = this;

            var actualReminders = [];
            this.reminderViews.forEach(function(v) {
                if (v instanceof TokenView || v instanceof ProjectCubeView || _this4.player.activeReminders.some(function(r) {
                        return r.cardName === v.reminder.cardName;
                    })) {
                    actualReminders.push(v);
                } else {
                    v.destroy();
                }
            });
            this.reminderViews = actualReminders;

            if (!this.reminderViews.some(function(v) {
                    return v instanceof TokenView && v.token.tokenName === TokenNames.JOURNEY;
                })) {
                var journeyToken = this.player.state.tokens.find(function(t) {
                    return t.owner === _this4.player && t.tokenName === TokenNames.JOURNEY;
                });
                if (!isUndefined(journeyToken)) {
                    var tokenView = new TokenView(journeyToken);
                    this.reminderViews.push(tokenView);
                    tokenView.render(this.countersNode);
                }
            }

            this.player.activeReminders.forEach(function(r) {
                var index = _this4.reminderViews.findIndex(function(v) {
                    return v instanceof ReminderView && r.cardName === v.reminder.cardName;
                });
                if (index === -1) {
                    var reminderView = new ReminderView(r, _this4.player.state.game);
                    _this4.reminderViews.push(reminderView);
                    reminderView.render(_this4.countersNode);
                    index = _this4.reminderViews.length - 1;
                }
                _this4.reminderViews[index].update();
            });
        }
    }, {
        key: "redraw",
        value: function redraw() {
            if (this.player.isActiveOpponent) {
                this.node.classList.add("active");
            } else {
                this.node.classList.remove("active");
            }
            if (this.rendered) {
                this.repositionCanvas();
                this.redrawBackground();
                this.setCursor();
            }
        }
    }, {
        key: "onReminderChange",
        value: function onReminderChange() {
            this.updateReminders();
            this.redraw();
        }
    }]);

    return PlayerInfoView;
}();