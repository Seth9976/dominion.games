"use strict";

webclient.component("holdButton", {
    bindings: {
        shiftAction: "<",
        shiftAmount: "<"
    },
    controller: ["$scope", function($scope) {
        var self = this;
        var INITIAL_DELAY = 500;
        var INTERVAL = 100;
        var activeTimeout = null;

        var stop = function stop() {
            if (activeTimeout !== null) {
                clearTimeout(activeTimeout);
                activeTimeout = null;
            }
            document.removeEventListener("mouseup", stop);
            document.removeEventListener("blur", stop);
        };
        var loop = function loop() {
            self.shiftAction(self.shiftAmount);
            activeTimeout = setTimeout(loop, INTERVAL);
            $scope.$parent.$digest();
        };
        self.startClick = function() {
            self.shiftAction(self.shiftAmount);
            if (activeTimeout === null) {
                activeTimeout = setTimeout(loop, INITIAL_DELAY);
            }
            document.addEventListener("mouseup", stop);
            document.addEventListener("blur", stop);
        };
    }],
    template: "\n        <div \n          ng-mousedown=\"$ctrl.startClick()\"\n          ng-mouseleave=\"$ctrl.endClick()\">\n        </div>\n    "
});

webclient.component("automatchComponent", {
    controller: ['automatch', '$element', 'cardService', 'preferences', "$scope", 'meta', function(automatch, $element, cardService, preferences, $scope, meta) {
        var self = this;

        self.ratedGamesHelp = function() {
            return ClientActions.openUrl('http://forum.shuffleit.nl/index.php?topic=1679.msg5889#msg5889');
        };
        self.practiceGamesHelp = function() {
            return ClientActions.openUrl('http://forum.shuffleit.nl/index.php?topic=1679.msg5889#msg5889');
        };

        self.automatch = automatch;
        self.phrases = Phrases;

        self.getFindGameText = function() {
            return getPhrase(Phrases.FIND_GAME);
        };
        self.getCardPoolHeaderText = function() {
            return getPhrase(Phrases.CARD_POOL_BOX_HEADER);
        };
        self.getFindBotGameText = function() {
            return getPhrase(Phrases.FIND_BOT_GAME);
        };
        self.getAutomatchFeedbackText = function() {
            return getPhrase(Phrases.AUTOMATCH_FEEDBACK);
        };

        self.getSearchText = function() {
            return getPhrase(Phrases.START_SEARCH);
        };
        self.getCancelText = function() {
            return getPhrase(Phrases.CANCEL_SEARCH);
        };
        self.getCancelSmallText = function() {
            return getPhrase(Phrases.CANCEL_SMALL);
        };
        self.getSpecialRulesHeaderText = function() {
            return getPhrase(Phrases.SPECIAL_KINGDOM_RULES);
        };
        self.getWarningTextSearchingForSubscriber = function() {
            return getPhrase(Phrases.WARNING_SEARCHING_SUBSCRIBER);
        };
        self.getWarningTextMaxRatingLow = function() {
            return getPhrase(Phrases.WARNING_MAX_RATING_LOW);
        };
        self.getWarningTextMinRatingHigh = function() {
            return getPhrase(Phrases.WARNING_MIN_RATING_HIGH);
        };

        self.showRating2P = function() {
            return automatch.matchingCriteria.automatchPreferences.get(AUTOMATCH_QUESTION.NUMBER_OF_PLAYERS) >= 1;
        };
        self.showRatingStandard = function() {
            return self.timerOptionIsActive(TimerPresetOptions.PATIENT) || self.timerOptionIsActive(TimerPresetOptions.FRIENDLY) || self.timerOptionIsActive(TimerPresetOptions.HASTY);
        };
        self.getLevel = function() {
            var level = automatch.getLevel2P();
            if (!self.showRating2P()) {
                level = automatch.getLevel3P();
                if (!self.showRatingStandard()) {
                    level = automatch.getLevel3PBlitz();
                }
            } else if (!self.showRatingStandard()) {
                level = automatch.getLevel2PBlitz();
            }
            level = Math.round(level * 10) / 10;
            return level;
        };
        self.getRatingTextMin = function() {
            var level = self.getLevel();
            var result = Math.round((level + automatch.minRatingDifference) * 10) / 10;
            return result;
        };
        self.getRatingTextMax = function() {
            var level = self.getLevel();
            var result = Math.round((level + automatch.maxRatingDifference) * 10) / 10;
            return result;
        };
        self.getAutomatchPreferenceKeys = function() {
            return automatch.matchingCriteria.keys().filter(function(a) {
                return ( /*automatch.showPreviewQueue || */ a !== AUTOMATCH_QUESTION.PREVIEW_GAME && a !== AUTOMATCH_QUESTION.NEW_EXPANSION_GAME);
            });
        };
        self.getStandardTimerOptions = function() {
            return [TimerPresetOptions.PATIENT, TimerPresetOptions.FRIENDLY, TimerPresetOptions.HASTY];
        };
        self.getBlitzTimerOptions = function() {
            return [TimerPresetOptions.RECKLESS];
        };
        self.getExpansionDurationText = function() {
            var rounded = void 0,
                days = automatch.daysOfSubscription;
            if (days > 30) {
                return getPhrase(Phrases.SUBSCRIPTION_YES);
            } else if (days <= 0) {
                return getPhrase(Phrases.SUBSCRIPTION_NO);
            } else {
                if (days > 5) {
                    rounded = days.toFixed(0);
                } else {
                    rounded = (Math.round(days * 10) / 10).toFixed(1);
                }
                return getPhrase(Phrases.SUBSCRIPTION_FOR) + ' ' + rounded + ' ' + getPhrase(Phrases.DAYS);
            }
        };
        self.getAutomatchPreferenceKey = function(automatchQuestion) {
            return automatch.matchingCriteria.translatedQuestionLabel(automatchQuestion);
        };
        self.automatchPreferenceValues = [MATCHING_PREFERENCE.REQUIRE, MATCHING_PREFERENCE.REJECT];
        self.getAutomatchPreferenceLabel = function(automatchQuestion, value) {
            return LANGUAGE.automatchValues[automatchQuestion][value];
        };
        self.getTimerPreferenceLabel = function(option) {
            return LANGUAGE.getLobbyTexts['TIMER_' + option.name.toUpperCase()];
        };
        self.getTimerOptionsLabel = function() {
            return LANGUAGE.getLobbyTexts['TIMER'];
        };
        self.automatchPreferenceIsActive = function(automatchQuestion, value) {
            var existing = automatch.matchingCriteria.automatchPreferences.get(automatchQuestion);
            if (existing === MATCHING_PREFERENCE.EITHER) return true;
            return existing === value;
        };
        self.timerOptionIsActive = function(value) {
            var existing = automatch.matchingCriteria.timerPreference.get(value);
            return existing >= 0;
        };
        self.toggleAutomatchPreference = function(automatchQuestion, value) {
            var output = void 0;
            var existing = automatch.matchingCriteria.automatchPreferences.get(automatchQuestion);
            if (existing === value || existing === MATCHING_PREFERENCE.EITHER) {
                if (value === MATCHING_PREFERENCE.REQUIRE) output = MATCHING_PREFERENCE.REJECT;
                else output = MATCHING_PREFERENCE.REQUIRE;
            } else {
                output = MATCHING_PREFERENCE.EITHER;
            }
            automatch.matchingCriteria.automatchPreferences.set(automatchQuestion, output);
            if (automatchQuestion === AUTOMATCH_QUESTION.RATED_GAME && output !== MATCHING_PREFERENCE.REJECT) {
                automatch.matchingCriteria.automatchPreferences.set(AUTOMATCH_QUESTION.PREVIEW_GAME, MATCHING_PREFERENCE.REJECT);
            }
            if (automatchQuestion === AUTOMATCH_QUESTION.PREVIEW_GAME && output !== MATCHING_PREFERENCE.REJECT) {
                automatch.matchingCriteria.automatchPreferences.set(AUTOMATCH_QUESTION.RATED_GAME, MATCHING_PREFERENCE.REJECT);
            }
            automatch.syncCriteria();
        };

        self.selectDefaultsIfNothingSelected = function() {
            if (!self.timerOptionIsActive(TimerPresetOptions.PATIENT) && !self.timerOptionIsActive(TimerPresetOptions.FRIENDLY) && !self.timerOptionIsActive(TimerPresetOptions.HASTY) && !self.timerOptionIsActive(TimerPresetOptions.RECKLESS)) {
                automatch.toggleTimerOption(TimerPresetOptions.PATIENT);
                automatch.toggleTimerOption(TimerPresetOptions.FRIENDLY);
            }
        };
        self.selectDefaultsIfNothingSelected();

        self.toggleTimerOption = function(option) {
            automatch.toggleTimerOption(option);
            self.selectDefaultsIfNothingSelected();
        };

        self.getTimerSettingValue = function(preset, parameter) {
            if (meta.model.timerPresetDescriptions) {
                var timerPresetDescription = meta.model.timerPresetDescriptions.presetOptionsTimerSettingsMap.get(preset);
                if (isUndefined(timerPresetDescription)) {
                    console.error("Could not find timerPresetOption " + preset);
                    return -1;
                }
                var value = timerPresetDescription.settings.get(parameter);
                if (isUndefined(value)) {
                    console.error("Could not find timeSettingsParameter " + parameter);
                    return -1;
                }
                return value;
            }
            return -1;
        };

        self.timerExplanationText = [];
        if (meta.model.timerPresetDescriptions) {
            self.timerExplanationText = getTimerExplanationText(self.getTimerSettingValue);
        }

        self.timerPopupVisible = false;
        self.showTimerPopup = function(value) {
            self.timerPopupVisible = value;
        };
        self.doneText = getPhrase(Phrases.DONE);

        self.expansionsLabel = getPhrase(Phrases.AUTOMATCH_LABEL_EXPANSIONS);
        self.ratingLabel = getPhrase(Phrases.AUTOMATCH_LABEL_RATING);
        self.chooseCardPoolText = getPhrase(Phrases.CHOOSE_CARD_POOL);
        self.minText = getPhrase(Phrases.MIN);
        self.maxText = getPhrase(Phrases.MAX);
        self.expansions = [Expansions.BASE].concat(ALL_EXPANSIONS);
        self.showTooltip = function(tooltip) {
            showTooltip($element, tooltip);
        };
        self.hideTooltip = hideTooltip;
        self.getImageForExpansion = function(expansion) {
            return expansion.boxArtPath;
        };
        self.explainSubscriptionsText = getPhrase(Phrases.EXPLAIN_SUBSCRIPTIONS);
        self.getLevelDescriptionsText = function() {
            return getPhrase(Phrases.LEVEL_DESCRIPTIONS)[self.automatch.cardPoolLevel - 1];
        };
        self.levelLabel = getPhrase(Phrases.CARD_POOL_LEVEL);
        self.minLevelLabel = getPhrase(Phrases.MIN_CARD_POOL_LEVEL);
        self.getCurrentGameConcepts = function() {
            return self.activeCardPoolLevel.concepts;
        };
        self.getGameConceptText = function(gameConcept) {
            return LANGUAGE.getGameConcepts[gameConcept].text;
        };
        self.doneText = getPhrase(Phrases.DONE);
        self.useLevelText = getPhrase(Phrases.USE_LEVEL);
        self.viewIntroductionCardSelectionText = getPhrase(Phrases.VIEW_INTRODUCTION_CARD_SELECTION);
        self.cardSelectionIntroductionText = getPhrase(Phrases.CARD_SELECTION_INTRODUCTION_TEXT);
        self.viewCardPoolLevelsText = getPhrase(Phrases.VIEW_CARD_POOL_LEVELS);
        self.explainCardPoolPopupVisible = false;
        self.introductionPopupVisible = false;
        self.cardPoolLevels = CardPoolLevels;
        self.activeCardPoolLevel = CardPoolLevels[self.automatch.cardPoolLevel - 1];
        self.activeTab = self.activeCardPoolLevel.tabs[0];
        self.showExplainCardPoolPopup = function(value) {
            self.explainCardPoolPopupVisible = value;
            self.introductionPopupVisible = false;
        };
        self.showIntroductionPopup = function(value) {
            self.explainCardPoolPopupVisible = false;
            self.introductionPopupVisible = value;
        };
        self.activateTab = function(tab) {
            self.activeTab = tab;
        };
        self.setActiveCardPoolLevel = function(level) {
            self.activeCardPoolLevel = level;
            self.activeTab = level.tabs[0];
        };
        self.reloadCards = function() {
            var cardObjects = cardService.getCardObjects();
            self.kingdomCards = cardObjects.filter(function(c) {
                return !c.isLandscape();
            });
            self.kingdomLandscapes = cardObjects.filter(function(c) {
                return c.isLandscape();
            });
        };
        self.useCurrentCardPoolLevel = function() {
            automatch.cardPoolLevel = parseInt(self.activeCardPoolLevel.level);
            automatch.updateCardPoolLevel();
            self.showExplainCardPoolPopup(false);
            self.automatch.syncMatchCriteria();
        };
        self.cardSizeFull = CardSizes.FULL;
        self.reloadCards();
    }],
    template: "\n        <div class=\"automatch-page automatch-table unselectable\" ng-class=\"{searching: $ctrl.automatch.iAmSearching()}\">\n            <div ng-if=\"$ctrl.introductionPopupVisible\" ng-include=\"'html/automatch/card-selection-introduction-2.0.0.html'\"></div>\n            <div ng-if=\"$ctrl.explainCardPoolPopupVisible\" ng-include=\"'html/automatch/explain-complexity-2.0.0.html'\"></div>\n            <div ng-if=\"$ctrl.timerPopupVisible\" ng-include=\"'html/timer-popup-2.0.0.html'\"></div>\n            <div class=\"fieldset-div automatch-fieldset automatch-top\">\n                <div class=\"fieldset-title\">{{::$ctrl.getFindGameText()}} <div class=\"fieldset-title-link\" ng-click=\"$ctrl.ratedGamesHelp()\">\u2139</div></div>\n                <div id=\"tooltip\" class=\"table-tooltip hidden\"></div>\n                <div class=\"automatch-options\">\n                    <div class=\"automatch-options-table\">\n                        <div class=\"automatch-options-row\">\n                            <div class=\"automatch-options-left-column\">\n                                {{$ctrl.getTimerOptionsLabel()}}\n                                <div class=\"fieldset-title-link\" ng-click=\"$ctrl.showTimerPopup(true)\">\u2139</div>\n                            </div>\n                            <div class=\"automatch-options-right-column\">\n                                <div class=\"multibutton\">\n                                    <div class=\"timerbutton-group\">\n                                        <div class=\"timerbutton\"\n                                          ng-repeat=\"v in $ctrl.getStandardTimerOptions()\"\n                                          ng-class=\"{active: $ctrl.timerOptionIsActive(v)}\"\n                                          ng-click=\"$ctrl.toggleTimerOption(v)\">\n                                            {{$ctrl.getTimerPreferenceLabel(v)}}\n                                        </div>\n                                    </div>\n                                </div>\n                                <div class=\"multibutton\">\n                                    <div class=\"timerbutton-group\">\n                                        <div class=\"timerbutton\"\n                                          ng-repeat=\"v in $ctrl.getBlitzTimerOptions()\"\n                                          ng-class=\"{active: $ctrl.timerOptionIsActive(v)}\"\n                                          ng-click=\"$ctrl.toggleTimerOption(v)\">\n                                            {{$ctrl.getTimerPreferenceLabel(v)}}\n                                        </div>\n                                    </div>\n                                </div>\n                            </div>\n                        </div>\n                        <div\n                          class=\"automatch-options-row\"\n                          ng-repeat=\"q in $ctrl.getAutomatchPreferenceKeys()\">\n                            <div class=\"automatch-options-left-column\">\n                                {{$ctrl.getAutomatchPreferenceKey(q)}}\n                            </div>\n                            <div class=\"automatch-options-right-column\">\n                                <div class=\"multibutton\">\n                                    <div\n                                      class=\"multibutton-inner\"\n                                      ng-repeat=\"v in $ctrl.automatchPreferenceValues\"\n                                      ng-class=\"{active: $ctrl.automatchPreferenceIsActive(q, v)}\"\n                                      ng-click=\"$ctrl.toggleAutomatchPreference(q, v)\">\n                                        {{$ctrl.getAutomatchPreferenceLabel(q, v)}}\n                                    </div>\n                                </div>\n                            </div>\n                        </div>\n                        <div class=\"automatch-options-double-row\">\n                            <div class=\"automatch-options-left-column\">\n                                <div>{{::$ctrl.ratingLabel}}</div>\n                                <div class=\"automatch-my-rating\">({{$ctrl.getLevel()}})</div>\n                                <div class=\"automatch-options-right-align-double-row\">\n                                    <div>{{::$ctrl.maxText}}</div>\n                                    <div>{{::$ctrl.minText}}</div>\n                                </div>\n                            </div>\n                            <div class=\"automatch-options-right-column-double-row\">\n                                <div class=\"automatch-options-sub-row\">\n                                    <hold-button class=\"minus-button\" shift-action=\"$ctrl.automatch.changeMaxRating\" shift-amount=\"-1\"></hold-button>\n                                    <input \n                                    class=\"numeric-button\" \n                                    type=\"number\"\n                                    autocomplete=\"off\" \n                                    min=\"-100\"\n                                    max=\"100\"\n                                    step=\"1\"\n                                    ng-change=\"$ctrl.automatch.updateMaxRatingDifference()\"\n                                    ng-model=\"$ctrl.automatch.maxRatingDifference\"/>\n                                    <hold-button class=\"plus-button\" shift-action=\"$ctrl.automatch.changeMaxRating\" shift-amount=\"1\"></hold-button>\n                                    <div class=\"automatch-currently-searching\">{{$ctrl.getRatingTextMax()}}</div>\n                                </div>\n                                <div class=\"automatch-options-sub-row\">\n                                    <hold-button class=\"minus-button\" shift-action=\"$ctrl.automatch.changeMinRating\" shift-amount=\"-1\"></hold-button>\n                                    <input \n                                    class=\"numeric-button\" \n                                    type=\"number\"\n                                    autocomplete=\"off\" \n                                    min=\"-100\"\n                                    max=\"100\"\n                                    step=\"1\"\n                                    ng-change=\"$ctrl.automatch.updateMinRatingDifference()\"\n                                    ng-model=\"$ctrl.automatch.minRatingDifference\"/>\n                                    <hold-button class=\"plus-button\" shift-action=\"$ctrl.automatch.changeMinRating\" shift-amount=\"1\"></hold-button>\n                                    <div class=\"automatch-currently-searching\">{{$ctrl.getRatingTextMin()}}</div>\n                                </div>\n                            </div>\n                        </div>\n                        <div class=\"automatch-options-double-row\">\n                            <div class=\"automatch-options-left-column\">\n                                {{::$ctrl.getCardPoolHeaderText()}}\n                                <div class=\"fieldset-title-link\" ng-click=\"$ctrl.showIntroductionPopup(true)\">\u2139</div>\n                                <div class=\"automatch-options-right-align-double-row\">\n                                    <div>{{::$ctrl.levelLabel}}</div>\n                                    <div>{{::$ctrl.minLevelLabel}}</div>\n                                </div>\n                            </div>\n                            <div class=\"automatch-options-right-column-double-row\">\n                                <div class=\"automatch-options-sub-row\">\n                                    <hold-button class=\"minus-button\" shift-action=\"$ctrl.automatch.changeCardPoolLevel\" shift-amount=\"-1\"></hold-button>\n                                    <input \n                                        class=\"numeric-button\" \n                                        type=\"number\"\n                                        autocomplete=\"off\" \n                                        min=\"1\"\n                                        max=\"10\"\n                                        step=\"1\"\n                                        ng-change=\"$ctrl.automatch.updateCardPoolLevel()\"\n                                        ng-model=\"$ctrl.automatch.cardPoolLevel\"/>\n                                    <hold-button class=\"plus-button\" shift-action=\"$ctrl.automatch.changeCardPoolLevel\" shift-amount=\"1\"></hold-button>\n                                </div>\n                                <div class=\"automatch-options-sub-row\">\n                                    <hold-button class=\"minus-button\" shift-action=\"$ctrl.automatch.changeMinCardPoolLevel\" shift-amount=\"-1\"></hold-button>\n                                    <input \n                                        class=\"numeric-button\" \n                                        type=\"number\"\n                                        autocomplete=\"off\" \n                                        min=\"1\"\n                                        max=\"10\"\n                                        step=\"1\"\n                                        ng-change=\"$ctrl.automatch.updateMinCardPoolLevel()\"\n                                        ng-model=\"$ctrl.automatch.minCardPoolLevel\"/>\n                                    <hold-button class=\"plus-button\" shift-action=\"$ctrl.automatch.changeMinCardPoolLevel\" shift-amount=\"1\"></hold-button>\n                                </div>\n                                <div class=\"automatch-options-description\">\n                                    {{$ctrl.getLevelDescriptionsText()}}\n                                </div>\n                            </div>\n                        </div>\n                    </div>\n                    <div ng-if=\"!$ctrl.automatch.iAmSearching()\">\n                        <button class=\"lobby-button gold-button larger-font automatch-button\" ng-click=\"$ctrl.automatch.searchNow()\">\n                            {{$ctrl.getSearchText()}}\n                        </button>\n                    </div>\n                    <div ng-if=\"$ctrl.automatch.iAmSearching()\">\n                        <button class=\"lobby-button gold-button selected larger-font automatch-button\" ng-click=\"$ctrl.automatch.cancel()\">\n                            {{$ctrl.getCancelText()}}\n                            \n                            <div class=\"automatch-swirly-border\">\n                                <div class=\"automatch-swirly\"></div>\n                                <div class=\"automatch-swirly delayed\"></div>\n                            </div>\n                        </button>\n                    </div>\n                        <div ng-if=\"$ctrl.automatch.waitingForSubscriber()\" class=\"automatch-warning\">{{$ctrl.getWarningTextSearchingForSubscriber()}}</div>\n                        <div ng-if=\"$ctrl.automatch.maxRatingDifference < 5\" class=\"automatch-warning\">{{$ctrl.getWarningTextMaxRatingLow()}}</div>\n                        <div ng-if=\"$ctrl.automatch.minRatingDifference > -5\" class=\"automatch-warning\">{{$ctrl.getWarningTextMinRatingHigh()}}</div>\n                </div>\n            </div>\n            <div class=\"automatch-options-datacomment\">{{$ctrl.getExpansionDurationText()}}</div>\n            <div ng-if=\"$ctrl.automatch.iAmSearching()\" class=\"fieldset-div automatch-fieldset automatch-middle automatch-queue\">\n                <div class=\"fieldset-title\">{{::$ctrl.getAutomatchFeedbackText()}} <div class=\"fieldset-title-link\" ng-click=\"$ctrl.ratedGamesHelp()\">\u2139</div></div>\n                <div class=\"automatch-queue-feedback\" style=\"overflow: hidden;\">\n                    {{$ctrl.automatch.getAutomatchCandidates()}}\n                </div>\n            </div>\n        </div>        \n    "
});