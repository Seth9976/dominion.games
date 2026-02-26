"use strict";

var publicPreferences = void 0;

webclient.service("preferences", ['$rootScope', 'serverMessenger', 'metaBroadcaster', function($rootScope, serverMessenger, metaBroadcaster) {

    var scope = $rootScope.$new(true);

    var preferences = this;

    publicPreferences = this;

    function setLanguage() {
        var i = preferences[UserPrefIds.CLIENT_LANGUAGE].arguments;
        if (i === 0) {
            LANGUAGE = ENGLISH;
        } else if (i === 1) {
            LANGUAGE = RUSSIAN;
        }
    }

    scope.$on(Events.USER_PREFERENCES, function(event, prefs) {
        timeLog('preferences.js USER PREFERENCES received.');
        $rootScope.$apply(function() {
            prefs.forEach(function(pref) {
                return preferences[pref.id] = pref;
            });
            if (prefs.some(function(pref) {
                    return pref.id === UserPrefIds.CARD_OWNERSHIP;
                })) {
                timeLog('preferences.js OWNERSHIP CHANGED send.');
                metaBroadcaster.send(Events.OWNERSHIP_CHANGED, preferences[UserPrefIds.CARD_OWNERSHIP]);
            }
            setLanguage();
        });
    });

    preferences.setUserPreference = function(pref) {
        preferences[pref.id] = pref;
        serverMessenger.setUserPreference(pref);
    };

    preferences.setUserPrefValue = function(id, value) {
        preferences[id].arguments = value;
        serverMessenger.setUserPreference(preferences[id]);
    };

    preferences.getUserPreference = function(id) {
        return preferences[id];
    };

    preferences.getUserPrefValue = function(id) {
        return preferences[id].arguments;
    };
}]);

var OptionsTabs = {
    DEFAULT: "default",
    AUTOPLAYS: "autoplay"
};

webclient.component("optionsTab", {
    bindings: {
        lobby: "<"
    },
    controller: ["$scope", "preferences", function($scope, preferences) {
        var self = this;

        self.regularButtonText = LANGUAGE.getAutoplayLabels.REGULAR_OPTIONS;
        self.autoplayButtonText = LANGUAGE.getAutoplayLabels.AUTOPLAY_OPTIONS;
        self.friendsButtonText = LANGUAGE.getTabLabels[LobbyTabs.FRIEND_LIST];
        self.cardlistsButtonText = LANGUAGE.getTabLabels[LobbyTabs.CARDLISTS];
        self.tabTitleText = LANGUAGE.getAutoplayLabels.CUSTOMIZE_OPTIONS;

        self.selectedTab = OptionsTabs.DEFAULT;
        self.setSelectedTab = function(tab) {
            self.selectedTab = tab;
            safeDigest($scope);
        };

        self.prefsLookup = {
            default: [UserPrefIds.NOTIFICATION_SOUNDS, UserPrefIds.SOUND_FX, UserPrefIds.MOVE_KINGDOM, UserPrefIds.CONFIRM_ACTIONS, UserPrefIds.USE_AUTOBUY, UserPrefIds.PREFERRED_BACKGROUND, UserPrefIds.FOLLOWERS_SEE_ACTIVITY, UserPrefIds.SPECTATORS_SEE_HAND, UserPrefIds.LOG_FIXED_BASIC_BONUS, UserPrefIds.TRANSPARENT_WAY_BUTTON, UserPrefIds.CHAT_VISIBLE, UserPrefIds.SPECTATOR_CHAT_IN_AUTOMATCH, UserPrefIds.ADVANCED_AUTOMATCH, UserPrefIds.PREMOVES, UserPrefIds.TIMER_DECISION_DISPLAY_ON],
            autoplay: [UserPrefIds.AUTOPLAY_SETTINGS],
            friends: []
        };

        self.animationsText = LANGUAGE.getUserPreferences[UserPrefIds.ANIMATION_TYPE] + ":";
        self.animationType = preferences.getUserPrefValue(UserPrefIds.ANIMATION_TYPE);
        self.updateAnimations = function() {
            return preferences.setUserPrefValue(UserPrefIds.ANIMATION_TYPE, self.animationType);
        };
        self.getAnimationModeText = function() {
            return LANGUAGE.getAnimationType[Object.values(AnimationOptions)[self.animationType]];
        };

        self.timerDisplayTypeText = LANGUAGE.getUserPreferences[UserPrefIds.TIMER_DISPLAY_TYPE] + ":";
        self.timerDisplayTypeValue = preferences.getUserPrefValue(UserPrefIds.TIMER_DISPLAY_TYPE);
        self.updateTimerDisplayType = function() {
            preferences.setUserPrefValue(UserPrefIds.TIMER_DISPLAY_TYPE, self.timerDisplayTypeValue);
        };
        self.getTimerDisplayTypeText = function() {
            return LANGUAGE.getTimerDisplayType[Object.values(TimerDisplayTypes)[self.timerDisplayTypeValue]];
        };
    }],
    template: "\n        <div class=\"user-pref-lobby-header\">{{$ctrl.tabTitleText}}</div>\n        <div class=\"user-pref-button-row\">\n            <button\n              class=\"lobby-button oval-button larger-font\"\n              ng-click=\"$ctrl.setSelectedTab('default')\"\n              ng-class=\"{active: $ctrl.selectedTab === 'default'}\">\n                {{$ctrl.regularButtonText}}\n            </button>\n            <button\n              class=\"lobby-button oval-button larger-font\"\n              ng-click=\"$ctrl.setSelectedTab('autoplay')\"\n              ng-class=\"{active: $ctrl.selectedTab === 'autoplay'}\">\n                {{$ctrl.autoplayButtonText}}\n            </button>\n        </div>\n        <div class=\"autoplay-documentation-link lobby\" ng-if=\"$ctrl.selectedTab === 'autoplay'\">\n            <a class=\"autoplay-documentation-link autoplay-text\" href=\"{{$ctrl.lobby.autoplayService.genericHelpLink()}}\" target=\"autoplay-help\">{{$ctrl.lobby.autoplayService.genericLinkText()}}</a>\n        </div>\n        <div class=\"user-pref-scroll-container\">\n            <user-preference\n                ng-repeat=\"prefId in $ctrl.prefsLookup[$ctrl.selectedTab]\"\n                key=\"{{$ctrl.lobby.preferenceLabels[pref]}}\"\n                id=\"prefId\"\n                ng-class=\"{simple: $ctrl.selectedTab === 'default'}\">\n            </user-preference>\n            <div class=\"animation-speed-pref-row\" ng-if=\"$ctrl.selectedTab === 'default'\">\n                <label class=\"unselectable\">{{$ctrl.animationsText}}</label>\n                <div class=\"user-pref-separator\"></div>\n                <input \n                  class=\"animations-options-slider\"\n                  type=\"range\"\n                  min=\"0\"\n                  max=\"5\"\n                  ng-change=\"$ctrl.updateAnimations()\"\n                  ng-model=\"$ctrl.animationType\"/>\n                <div class=\"prefs-animation-label unselectable\">{{$ctrl.getAnimationModeText()}}</div>\n            </div>\n            <div class=\"animation-speed-pref-row\" ng-if=\"$ctrl.selectedTab === 'default'\">\n                <label class=\"unselectable\">{{$ctrl.timerDisplayTypeText}}</label>\n                <div class=\"user-pref-separator\"></div>\n                <input \n                  class=\"animations-options-slider\"\n                  type=\"range\"\n                  min=\"0\"\n                  max=\"4\"\n                  ng-change=\"$ctrl.updateTimerDisplayType()\"\n                  ng-model=\"$ctrl.timerDisplayTypeValue\"/>\n                <div class=\"prefs-animation-label unselectable\">{{$ctrl.getTimerDisplayTypeText()}}</div>\n            </div>\n        </div>\n    "
});