"use strict";

webclient.component("accountInfo", {
    bindings: {
        lobby: "=lobbyController"
    },
    controllerAs: "account",
    controller: ['$scope', '$window', 'meta', 'connection', '$rootScope', 'cardService', 'preferences', '$element', function($scope, $window, meta, connection, $rootScope, cardService, preferences, $element) {
        var account = this;

        account.user = meta.model.me;
        account.labels = LANGUAGE.getUserPreferences;
        account.showChangePassword = false;
        account.bonus_code = "";
        account.choosingBonusExpansion = false;
        account.expansionOptions = [];
        account.chosenExpansion = -1;
        account.boughtExpansion = '';
        account.expireTime = undefined;
        account.expansions = [Expansions.BASE].concat(ALL_EXPANSIONS).filter(function(e) {
            return !DISABLED_EXPANSIONS.includes(e);
        });
        account.statusText = "";

        account.willExpire = function(expansion) {
            return expansion !== Expansions.BASE && cardService.ownershipEndsAt(expansion);
        };

        account.setExpireInfo = function(expansion) {
            account.expireExpansion = expansion;
            account.expireTime = account.willExpire(expansion) ? account.subscriptionEndTime(expansion) : undefined;
        };

        account.unsetExpireInfo = function() {
            account.expireExpansion = undefined;
            account.expireTime = undefined;
        };

        account.getTranslation = function(expansion) {
            return LANGUAGE.getExpansionName[expansion];
        };

        account.toggleChangePassword = function() {
            return account.showChangePassword = !account.showChangePassword;
        };

        account.changePassword = function() {
            if (account.passwordChangeInvalid()) return;
            connection.changePassword(account.old_password, account.password);
        };

        account.validateBonusCode = function() {
            connection.validateBonusCode(meta.model.me.id, account.bonus_code);
        };

        account.selectExpansion = function(expansion) {
            account.chosenExpansion = expansion;
            var player_id = meta.model.me.id;
            var bonus_code = account.bonus_code;
            console.log("now acquiring %o %o %o", expansion, player_id, bonus_code);
            connection.acquireBonusExpansion(player_id, bonus_code, expansion);
        };

        account.passwordChangeInvalid = function() {
            var a = account.old_password === "" || account.password === "" || account.repeatPassword === "";
            var b = isUndefined(account.old_password) || isUndefined(account.password) || isUndefined(account.repeatPassword);
            var c = account.password !== account.repeatPassword;
            if (c) account.statusText = LANGUAGE.getError[FailureReasons.WRONG_PASSWORD];
            else account.statusText = "";
            return a || b || c || connection.isConnecting();
        };

        $scope.$on(Events.COMMAND_SUCCEEDED, function(event, reason) {
            if (reason === SuccessDescriptions.PASSWORD_CHANGED) {
                timeLog('account-info.js PASSWORD CHANGED event');
                $scope.$apply(account.showChangePassword = false);
            }
        });

        $scope.$on(Events.BONUS_CODE_VALIDATED, function(event, bonusCodeValidated) {
            account.expansionOptions = bonusCodeValidated.expansionList;
            account.boughtExpansion = bonusCodeValidated.boughtExpansion;
            $scope.$apply(account.choosingBonusExpansion = true);
            document.getElementsByClassName("user-pref-string-id")[0].style.display = 'none';
        });

        $scope.$on(Events.COMMAND_SUCCEEDED, function(event, reason) {
            if (reason === SuccessDescriptions.SUBSCRIPTION_UPDATED) {
                account.choosingBonusExpansion = false;
                account.statusText = "";
                document.getElementsByClassName("user-pref-string-id")[0].style.display = '';
                $scope.$digest();
            }
        });

        $scope.$on(Events.COMMAND_FAILED, function(event, failure) {
            account.statusText = failure.toTranslatedString();
            safeDigest($scope);
        });

        account.yourSubscriptionHelp = function() {
            return alert("Help for subscriptions not implemented.");
        };
        account.yourAccountHelp = function() {
            return alert("Help for account not implemented");
        };
        account.orientation = function() {
            return $window.innerHeight > $window.innerWidth ? 'portrait' : 'landscape';
        };

        account.phrases = PHRASES;
        account.userOwns = function(expansion) {
            return cardService.ownership.ownsExpansion(expansion);
        };

        account.subscriptionEndDate = function(expansion) {
            if (expansion === Expansions.BASE) {
                return account.phrases.FOR_FREE;
            }
            var date = cardService.ownershipEndsAt(expansion);
            return date ? shortDateString(date) : '-';
        };

        account.subscriptionEndTime = function(expansion) {
            if (expansion === Expansions.BASE) {
                return account.phrases.FOR_FREE;
            }
            var date = cardService.ownershipEndsAt(expansion);
            return date ? timeString(date) : '-';
        };

        account.poolEndDate = function(level) {
            var date = cardService.ownership.levelEndsAt(level);
            return date ? shortDateString(date) : '-';
        };

        account.getImageForExpansion = function(expansion) {
            return expansion.boxArtPath;
        };

        account.emailPref = preferences.getUserPreference(UserPrefIds.EMAIL);
        account.subtitleText = LANGUAGE.getPhrase[Phrases.INDIVIDUAL_EXPANSIONS];

        account.shouldShowExpansions = ALL_EXPANSIONS.some(function(e) {
            return cardService.ownership.ownsExpansion(e);
        });
    }],
    template: "\n    <div class=\"account-info\">\n        <div class=\"fieldset-div account-fieldset account-subscription-info\">\n            <div class=\"fieldset-title\">{{account.phrases.YOUR_SUBSCRIPTION}}</div>\n            <div class=\"pool-subscription-table\">\n                <div class=\"subscription-label\">{{account.phrases.BASE_ONLY}}:</div> <div class=\"subscription-date\">{{account.phrases.FOR_FREE}}</div>\n                <div class=\"subscription-label\">{{account.phrases.CORE_SUBSCRIPTION}}:</div> <div class=\"subscription-date\">{{account.poolEndDate(5)}}</div>\n                <div class=\"subscription-label\">{{account.phrases.COMPLETE_SUBSCRIPTION}}:</div> <div class=\"subscription-date\">{{account.poolEndDate(10)}}</div>\n            </div>\n            <div class=\"subscription-filler\"></div>\n            <div class=\"subscription-subtitle\" ng-if-start=\"account.shouldShowExpansions\"> {{account.subtitleText}} </div>\n            <div class=\"account-template-expansion-matrix\" ng-if-end ng-include=\"'html/account/subscriptions-2.0.0.html'\"></div>\n        </div>\n        <div class=\"fieldset-div account-fieldset\">\n            <div class=\"fieldset-title\">{{account.phrases.YOUR_ACCOUNT}}</div>\n            <ul ng-if=\"!account.choosingBonusExpansion\">\n                <li class=\"account-pref\">\n                    <label>{{account.labels.USERNAME}}: </label>\n                    <label> {{account.user.name}} </label>\n                </li>\n                <li class=\"account-pref\" ng-hide=\"account.showChangePassword\">\n                    <label>{{account.labels.PASSWORD}}: </label>\n                    <input type=\"password\" autocomplete=\"off\" class=\"invisible-take-up-space\">\n                    <button class=\"profile-button copper-button\" ng-click=\"account.toggleChangePassword()\">{{account.phrases.CHANGE_PASSWORD}}</button>\n                </li>\n                <li class=\"account-pref\" ng-show=\"account.showChangePassword\">\n                    <label>{{account.labels.OLD_PASSWORD}}: </label>\n                    <input type=\"password\" autocomplete=\"off\" ng-model=\"account.old_password\">\n                    <button class=\"profile-button stone-button\" ng-click=\"account.toggleChangePassword()\" tabindex=\"-1\">{{account.phrases.HIDE}}</button>\n                </li>\n                <li class=\"account-pref\" ng-show=\"account.showChangePassword\">\n                    <label>{{account.labels.NEW_PASSWORD}}: </label>\n                    <input type=\"password\" ng-model=\"account.password\">\n                </li>\n                <li class=\"account-pref\" ng-show=\"account.showChangePassword\">\n                    <label>{{account.labels.REPEAT_PASSWORD}}: </label>\n                    <input type=\"password\" ng-model=\"account.repeatPassword\">\n                    <button class=\"profile-button copper-button\" ng-click=\"account.changePassword()\">{{account.phrases.CHANGE_PASSWORD}}</button>\n                </li>\n                <li class=\"account-pref\">\n                    <label>{{account.labels.USE_BONUS_CODE}}: </label>\n                    <input type=\"text\" value=\"\" ng-model=\"account.bonus_code\">\n                    <button class=\"profile-button copper-button\" ng-click=\"account.validateBonusCode()\">{{account.phrases.VALIDATE_BONUS_CODE}}</button>\n                </li>\n                <user-pref-string class=\"account-pref\" pref=\"account.emailPref\"></user-pref-string>\n            </ul>\n            \n            <ul>\n                <li class=\"account-pref\" ng-repeat=\"prefId in account.lobby.tab.preferences\">\n                    <user-preference tab=\"account.lobby.tab\" key=\"{{account.lobby.preferenceLabels[pref]}}\" id=\"prefId\"></user-preference>\n                </li>\n            </ul>\n            \n            <div class=\"\" ng-if=\"account.choosingBonusExpansion\">\n                <h1 class=\"bonus-expansion-h1\" >{{account.labels.BONUS_CODE_ORIGIN}} <span class=\"bonus-expansion-bought\">{{account.getTranslation(account.boughtExpansion.name)}}</span></h1>\n                <h2 class=\"bonus-expansion-h2\" >{{account.labels.BONUS_CODE_CHOOSE_EXPANSION}}</h2>\n            </div>\n            <div class=\"bonus-expansion-button-list\" ng-if=\"account.choosingBonusExpansion\">\n                <div ng-repeat=\"expansion in account.expansionOptions\" style=\"float:left\">\n                   <button expansion=\"{{account.getTranslation(expansion)}}\" class=\"lobby-button bonus-expansion-button ng-binding\" ng-class=\"{rood: expansion===account.chosenExpansion}\" ng-click=\"account.selectExpansion(expansion)\">{{account.getTranslation(expansion)}}</button>\n                </div>\n            </div>\n        </div>\n        <div id=\"tooltip\" class=\"table-tooltip hidden\"></div>\n    </div>\n    "
});