"use strict";

webclient.component("gameRules", {
    controller: ["tableService", "meta", "kingdomService", "$scope", function(tableService, meta, kingdomService, $scope) {
        var self = this;
        self.title = LANGUAGE.getLobbyTexts['GAME_OPTIONS'];
        self.isHost = function() {
            return tableService.heroIsHost();
        };

        self.rules = [TableRuleIds.SHOW_VP_COUNTER
            /*,
                                                              TableRuleIds.PREVIEW_GAME*/
        ];

        self.toggleLabel = function(rule) {
            return LANGUAGE.getTableRule[rule];
        };
        self.checkRule = function(rule) {
            if (tableService.hasTable()) return tableService.getRuleValue(rule);
        };

        self.currentTimer = self.checkRule(TableRuleIds.TIME_SETTINGS);

        var clearKingdom = function clearKingdom() {
            var kingdom = [new RequiredLandscapeTypes(LANDSCAPE_TYPES.ALL), new RequiredLandscapeTypes(LANDSCAPE_TYPES.ALL - LANDSCAPE_TYPES.WAY)];
            tableService.changeRule(new TableRule(TableRuleIds.REQUIRED_CARDS, -1, kingdom));
            var specialRules = new SpecialKingdomRules(TernaryField.RANDOM, TernaryField.RANDOM, undefined, undefined, undefined, undefined, []);
            tableService.changeRule(new TableRule(TableRuleIds.SPECIAL_KINGDOM_RULES, -1, specialRules));
            tableService.changeRule(new TableRule(TableRuleIds.USED_EXPANSIONS, -1, ObjectValues(Expansions).filter(function(e) {
                return e !== Expansions.DEPRECATED;
            })));
            kingdomService.selectionMode = CardNames.BACK;
        };

        self.toggleRule = function(rule) {
            if (self.isHost()) {
                var value = !self.checkRule(rule);
                tableService.changeRule(new TableRule(rule, value));
            }
        };

        self.spectatorLabel = LANGUAGE.getTableRule[TableRuleIds.SPECTATE_RULES];
        self.getSpectatorModes = function() {
            return [Phrases.YES, Phrases.NO, Phrases.FRIENDS_ONLY];
        };
        self.getSpectatorLabel = function(o) {
            return getPhrase(o);
        };
        self.setSpectatorMode = function(o) {
            if (self.isHost()) {
                var index = self.getSpectatorModes().indexOf(o);
                var options = [GroupIds.EVERYBODY, GroupIds.NOBODY, GroupIds.FRIENDS_OF];
                var group = options[index];
                var arg = -1;
                if (group === GroupIds.FRIENDS_OF) arg = meta.model.me.id;
                tableService.changeRule(new TableRule(TableRuleIds.SPECTATE_RULES, group, arg));
            }
        };
        self.getActiveSpectatorMode = function(o) {
            if (tableService.hasTable()) {
                var options = [GroupIds.EVERYBODY, GroupIds.NOBODY, GroupIds.FRIENDS_OF];
                var index = options.indexOf(self.checkRule(TableRuleIds.SPECTATE_RULES).id);
                return self.getSpectatorModes()[index];
            } else {
                return 0;
            }
        };

        self.scriptedRules = ObjectValues(AUTOMATCH_QUESTION).filter(function(a) {
            return a.becomesTableRule && a !== AUTOMATCH_QUESTION.PREVIEW_GAME;
        });
        self.getScriptedRulesText = function() {
            return self.scriptedRules.map(function(r) {
                return LANGUAGE.automatchQuestions[r];
            }).join("/");
        };
        self.toggleScriptedRule = function(rule) {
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
        self.checkScriptedRule = function(rule) {
            var list = tableService.getRuleValue(TableRuleIds.SCRIPTED_RULES);
            return list.includes(rule);
        };

        self.timerOptions = Object.values(TimerPresetOptions).filter(function(preset) {
            return preset !== TimerPresetOptions.CUSTOM;
        }).reverse().map(function(v) {
            return new TimerSettings(v);
        });

        self.getTimerName = function() {
            return LANGUAGE.getLobbyTexts['TIMER'];
        };
        self.getTimerLabel = function(name) {
            return LANGUAGE.getLobbyTexts['TIMER_' + name.toUpperCase()];
        };

        self.setTimer = function(timer) {
            if (self.isHost()) {
                self.currentTimer = timer;
                tableService.changeRule(new TableRule(TableRuleIds.TIME_SETTINGS, self.currentTimer));
            }
        };

        $scope.$on(Events.TABLE_RULE_CHANGED, function(e, r) {
            if (r.rule.id === TableRuleIds.TIME_SETTINGS) {
                self.currentTimer = r.rule.value;
                $scope.$digest();
            }
        });
        self.showTimerPopup = function(value) {
            $scope.$parent.$ctrl.showTimerPopup(value);
        };
    }],
    template: "\n            <div\n              class=\"fieldset-div table-fieldset game-options\"\n              ng-class=\"{condensed: $ctrl.condensed}\">\n                <div class=\"fieldset-title\"> {{$ctrl.title}}</div>\n                <div\n                    class=\"table-toggle-container\"\n                    ng-repeat=\"rule in $ctrl.rules\">\n                    <div class=\"toggle-label\">\n                        {{$ctrl.toggleLabel(rule)}}\n                    </div>\n                    <div class=\"user-pref-separator\"></div>\n                    <div class=\"switch-button\" ng-class=\"{active: $ctrl.checkRule(rule), unclickable: !$ctrl.isHost()}\" ng-click=\"$ctrl.toggleRule(rule)\">\n                        <div class=\"switch-button-slider\"></div>\n                    </div>\n                </div>\n                <div\n                  class=\"table-toggle-container\"\n                  ng-repeat=\"rule in $ctrl.scriptedRules\">\n                    <div class=\"toggle-label\">\n                        {{$ctrl.getScriptedRulesText(rule)}}\n                    </div>\n                    <div class=\"user-pref-separator\"></div>\n                    <div class=\"switch-button\" ng-class=\"{active: $ctrl.checkScriptedRule(rule), clickable: $ctrl.isHost()}\" ng-click=\"$ctrl.toggleScriptedRule(rule)\">\n                        <div class=\"switch-button-slider\"></div>\n                    </div>\n                </div>\n                <div class=\"table-toggle-container\">\n                    <div class=\"toggle-label unselectable\">\n                        {{$ctrl.spectatorLabel}}\n                    </div>\n                    <div class=\"user-pref-separator\"></div>\n                    <div class=\"multibutton\" ng-class=\"{clickable: $ctrl.isHost()}\"\">\n                        <div\n                          class=\"multibutton-inner unselectable\"\n                          ng-repeat=\"o in $ctrl.getSpectatorModes()\"\n                          ng-click=\"$ctrl.setSpectatorMode(o)\"\n                          ng-class=\"{active: o === $ctrl.getActiveSpectatorMode(),\n                                     unclickable: !$ctrl.isHost()}\">\n                            {{$ctrl.getSpectatorLabel(o)}}\n                        </div>\n                    </div>\n                </div>\n                <div class=\"table-toggle-container\">\n                    <div class=\"toggle-label unselectable\">\n\t\t\t\t\t    {{$ctrl.getTimerName()}}\n                        <div class=\"fieldset-title-link\" ng-click=\"$ctrl.showTimerPopup(true)\">\u2139</div>\n                    </div>\n                    <div class=\"user-pref-separator\"></div>\n                    <div class=\"multibutton\" ng-class=\"{clickable: $ctrl.isHost()}\">\n                        <div\n                          class=\"multibutton-inner unselectable\"\n                          ng-repeat=\"timerOpt in $ctrl.timerOptions\"\n                          ng-click=\"$ctrl.setTimer(timerOpt)\"\n                          ng-class=\"{active: timerOpt.timerPresetOption === $ctrl.currentTimer.timerPresetOption,\n                                     unclickable: !$ctrl.isHost()}\">\n                            {{$ctrl.getTimerLabel (timerOpt.timerPresetOption.name)}}\n                        </div>\n                    </div>\n                </div>\n            </div>"
});