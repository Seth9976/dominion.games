"use strict";

webclient.component("optionsWindow", {
    controller: ["preferences", "game", "$scope", function(preferences, game, $scope) {
        var self = this;
        game.optionsWindow = this;

        self.title = LANGUAGE.getTabLabels[LobbyTabs.OPTIONS];
        self.showing = false;

        self.backgroundText = LANGUAGE.getUserPreferences[UserPrefIds.PREFERRED_BACKGROUND];
        self.backgroundNumber = preferences.getUserPrefValue(UserPrefIds.PREFERRED_BACKGROUND);
        self.updateBackground = function() {
            return game.optionsModel.setBackground(self.backgroundNumber);
        };
        self.shiftBackground = function(shift) {
            self.backgroundNumber += shift;
            if (self.backgroundNumber < UserPrefIds.PREFERRED_BACKGROUND.args.min) self.backgroundNumber = UserPrefIds.PREFERRED_BACKGROUND.args.max;
            if (self.backgroundNumber > UserPrefIds.PREFERRED_BACKGROUND.args.max) self.backgroundNumber = UserPrefIds.PREFERRED_BACKGROUND.args.min;
            self.updateBackground();
        };
        self.maxBackground = UserPrefIds.PREFERRED_BACKGROUND.args.max;

        self.animationsText = LANGUAGE.getUserPreferences[UserPrefIds.ANIMATION_TYPE];
        self.animationType = preferences.getUserPrefValue(UserPrefIds.ANIMATION_TYPE);
        self.updateAnimations = function() {
            return game.optionsModel.setAnimations(self.animationType);
        };
        self.getAnimationModeText = function() {
            return LANGUAGE.getAnimationType[Object.values(AnimationOptions)[self.animationType]];
        };

        self.toggleBooleanPreference = function(pref) {
            return game.optionsModel.toggleBooleanPreference(pref);
        };
        self.booleanPreferences = [UserPrefIds.MOVE_KINGDOM, UserPrefIds.CONFIRM_ACTIONS, UserPrefIds.NOTIFICATION_SOUNDS, UserPrefIds.USE_AUTOBUY, UserPrefIds.PREMOVES];
        self.booleanIsActive = function(preference) {
            return preferences.getUserPrefValue(preference);
        };
        self.getBooleanLabel = function(preference) {
            return LANGUAGE.getUserPreferences[preference];
        };

        self.refreshTimerDisplays = function() {
            game.layoutModel.computeBestLayout();
            game.state.players.forEach(function(p) {
                return p.infoView.redraw();
            });
            game.logModel.statusBarView.redrawTimer();
        };

        self.timerDisplayTypeText = LANGUAGE.getUserPreferences[UserPrefIds.TIMER_DISPLAY_TYPE];
        self.timerDisplayTypeValue = preferences.getUserPrefValue(UserPrefIds.TIMER_DISPLAY_TYPE);
        self.updateTimerDisplayType = function() {
            game.optionsModel.setTimerDisplayType(self.timerDisplayTypeValue);
            self.refreshTimerDisplays();
        };
        self.getTimerDisplayTypeText = function() {
            return LANGUAGE.getTimerDisplayType[Object.values(TimerDisplayTypes)[self.timerDisplayTypeValue]];
        };

        self.timerDecisionDisplayOnText = LANGUAGE.getUserPreferences[UserPrefIds.TIMER_DECISION_DISPLAY_ON]; // TODO localizatin
        self.timerDecisionDisplayOnValue = preferences.getUserPrefValue(UserPrefIds.TIMER_DECISION_DISPLAY_ON);
        self.toggleTimerDecisionDisplay = function() {
            self.timerDecisionDisplayOnValue = !self.timerDecisionDisplayOnValue;
            game.optionsModel.setTimerDecisionDisplayOn(self.timerDecisionDisplayOnValue);
            self.refreshTimerDisplays();
        };

        self.click = function() {
            self.showing = !self.showing;
        };
    }],
    template: "\n    <div \n      class=\"options-window-container\"\n      ng-if=\"$ctrl.showing\"\n      ng-click=\"$ctrl.click()\">\n        <div class=\"options-window\" ng-click=\"$event.stopPropagation()\">\n            <div \n              class=\"card-window-close-button\"\n              ng-click=\"$ctrl.click()\">\n            </div>\n            <div class=\"game-options-title\"> {{$ctrl.title}} </div>\n            <div class=\"game-options-scroll-container\">\n                <div class=\"game-options-row\">\n                    <div class=\"game-options-label unselectable\">{{$ctrl.backgroundText}}</div>\n                    <div class=\"minus-button\" ng-click=\"$ctrl.shiftBackground(-1)\"></div>\n                    <input \n                      class=\"numeric-button\" \n                      type=\"number\"\n                      autocomplete=\"off\" \n                      min=\"0\"\n                      max=\"$ctrl.maxBackground\"\n                      ng-change=\"$ctrl.updateBackground()\"\n                      ng-model=\"$ctrl.backgroundNumber\"/>\n                    <div class=\"plus-button\" ng-click=\"$ctrl.shiftBackground(1); $event.stopPropagation();\"></div>\n                </div>\n                <div class=\"game-options-row\">\n                    <div class=\"game-options-label unselectable\">{{$ctrl.animationsText}}</div>\n                    <input \n                      class=\"game-options-slider\"\n                      type=\"range\"\n                      min=\"0\"\n                      max=\"5\"\n                      ng-change=\"$ctrl.updateAnimations()\"\n                      ng-model=\"$ctrl.animationType\"/>\n                    <div class=\"animation-mode-label unselectable\">{{$ctrl.getAnimationModeText()}}</div>\n                </div>\n                <div class=\"game-options-row\">\n                    <div class=\"game-options-label unselectable\">{{$ctrl.timerDisplayTypeText}}</div>\n                    <input\n                      class=\"game-options-slider\"\n                      type=\"range\"\n                      min=\"0\"\n                      max=\"4\"\n                      ng-change=\"$ctrl.updateTimerDisplayType()\"\n                      ng-model=\"$ctrl.timerDisplayTypeValue\"/>\n                    <div class=\"animation-mode-label unselectable\">{{$ctrl.getTimerDisplayTypeText()}}</div>\n                </div>\n                <div class=\"game-options-row\">\n                    <div class=\"game-options-label unselectable\">{{$ctrl.timerDecisionDisplayOnText}}</div>\n                    <div\n                    class=\"switch-button\"\n                    ng-class=\"{active:$ctrl.timerDecisionDisplayOnValue}\"\n                    ng-click=\"$ctrl.toggleTimerDecisionDisplay()\">\n                        <div class=\"switch-button-slider\">\n                        </div>\n                    </div>\n                </div>\n                <div class=\"game-options-row\" ng-repeat=\"pref in $ctrl.booleanPreferences\">\n                    <div class=\"game-options-label unselectable\">{{$ctrl.getBooleanLabel(pref)}}</div>\n                    <div\n                      class=\"switch-button\"\n                      ng-class=\"{active:$ctrl.booleanIsActive(pref)}\"\n                      ng-click=\"$ctrl.toggleBooleanPreference(pref)\">\n                        <div class=\"switch-button-slider\">\n                        </div>\n                    </div>\n                </div>\n            </div>\n        </div>\n    </div>\n"
});