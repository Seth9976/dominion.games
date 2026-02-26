"use strict";

webclient.component("signUpForm", {
    controller: ['$scope', 'game', 'signUp', 'metaBroadcaster', function($scope, game, signUp, metaBroadcaster) {
        var self = this;
        self.username = "";
        self.password = "";
        self.confirmPassword = "";
        self.email = "";
        self.gender = 2;
        self.termsOfService = false;
        self.statusText = "";

        self.shouldShow = function() {
            return signUp.shouldShow();
        };
        self.shouldShowStatus = function() {
            return signUp.shouldShowStatus();
        };
        self.send = function() {
            if (!validateForm()) {
                safeDigest($scope);
                return;
            }
            signUp.send(new AccountInformation(self.username, self.password, self.email, self.gender));
        };

        self.getTermsOfServiceText = function() {
            var s = getPhrase(Phrases.TERMS_OF_SERVICE);
            var url = getPhrase(Phrases.TERMS_OF_SERVICE_URL) || "terms-of-service.html";
            var link = "<a href=\"" + url + "\" target=\"_blank\" class=\"tos-link\" style=\"display:inline-block;\">" + s + '</a>';
            return getPhrase(Phrases.TOC_SENTENCE).replace('TERMS_OF_SERVICE', link);
        };

        self.getActivationStyle = function() {
            if (isIllegalForm()) return "disabled-button";
            return "legal-sign-up activated";
        };

        function validateForm() {
            var b = validateUsername();
            if (b) b &= validatePassword();
            if (b) b &= validateToS();
            if (b) b &= validateEmail();
            return b;
        }

        self.validateEmail = function() {
            timeLog("Invalid e-mail: ", isInvalidEmail());
            isInvalidEmail();
        };

        function validateUsername() {
            var b = self.username.length > 1;
            if (!b) {
                self.statusText = "Username too short";
                return false;
            }
            b &= self.username.length < 21;
            if (!b) self.statusText = "Username too long";
            return b;
        }

        function validatePassword() {
            var b = self.password === self.confirmPassword;
            if (!b) self.statusText = "Passwords do not match";
            return b;
        }

        function validateToS() {
            var b = self.termsOfService === true;
            if (!b) self.statusText = "In order to create an account, you must accept our Terms of Service.";
            return b;
        }

        function validateEmail() {
            var s = self.email;
            var b = isUndefined(s) ? false : s.length > 5;
            b &= s.indexOf('@') > -1;
            b &= s.indexOf('.') > -1;
            if (!b) self.statusText = "Please enter a valid e-mail address";
            return b;
        }

        function isInvalidEmail() {
            var s = self.email;
            if (isUndefined(s)) s = "";
            var b = s.length < 6;
            b |= s.indexOf('@') === -1;
            b |= s.indexOf('.') === -1;
            return b;
        }

        function isIllegalForm() {
            var a = self.password === "" || self.confirmPassword === "";
            a |= isUndefined(self.password) || isUndefined(self.confirmPassword);
            a |= self.password !== self.confirmPassword;
            a |= self.username.length < 2;
            a |= isInvalidEmail();
            a |= self.termsOfService === false;
            return a;
        }

        self.return = function() {
            metaBroadcaster.send(Events.CLOSE_SIGNUP_FORM);
        };

        self.getCreateAccountText = function() {
            return getPhrase(Phrases.CREATE_ACCOUNT);
        };
        self.getUsernameText = function() {
            return getPhrase(Phrases.USERNAME);
        };
        self.getPasswordText = function() {
            return getPhrase(Phrases.PASSWORD);
        };
        self.getConfirmPasswordText = function() {
            return getPhrase(Phrases.CONFIRM_PASSWORD);
        };
        self.getEmailText = function() {
            return getPhrase(Phrases.EMAIL);
        };
        self.getSignUpText = function() {
            return getPhrase(Phrases.SIGN_UP);
        };
        self.getSigningUpText = function() {
            return getPhrase(Phrases.SIGNING_UP);
        };
        self.getTitleClass = function() {
            return LANGUAGE === RUSSIAN ? " smaller" : "";
        };
        self.getReturnText = function() {
            return "< " + getPhrase(Phrases.LOGIN);
        };

        $scope.$on(Events.COMMAND_FAILED, function(event, failure) {
            if (signUp.isSignupError(failure)) {
                self.statusText = failure.toTranslatedString();
            }
        });
    }],
    template: "\n                <form class=\"sign-up-form\"\n\t\t\t\t      name=\"signUpForm\"\n\t\t\t\t      method=\"post\"\n\t\t\t\t      ng-if=\"$ctrl.shouldShow()\"\n\t\t\t\t      ng-submit='$ctrl.send()'>\n                    <div \n                        class=\"back-link\"\n                        ng-click=\"$ctrl.return()\">\n                        {{$ctrl.getReturnText()}}\n                    </div>\n                    <div class=\"sign-up-title{{$ctrl.getTitleClass()}}\">{{$ctrl.getCreateAccountText()}}</div>\n                    <input type=\"text\" \n                           name=\"usernameInput\"\n                           class=\"sign-up-text-input {{$ctrl.usernameStyle}}\"                       \n                           placeholder=\"{{$ctrl.getUsernameText()}}\" \n                           ng-model=\"$ctrl.username\"\n                           required/>\n                    <input type=\"password\"\n                           name=\"password\"\n                           class=\"sign-up-text-input {{$ctrl.passwordStyle}}\" \n                           placeholder=\"{{$ctrl.getPasswordText()}}\"\n                           ng-model=\"$ctrl.password\"\n                           required/>\n                    <input type=\"password\"\n                           name=\"confirmPassword\"\n                           class=\"sign-up-text-input {{$ctrl.confirmPasswordStyle}}\" \n                           placeholder=\"{{$ctrl.getConfirmPasswordText()}}\" \n                           ng-model=\"$ctrl.confirmPassword\"\n                           required/>\n                    <input type=\"text\"\n                           name=\"email-input\"\n                           class=\"sign-up-text-input {{$ctrl.emailStyle}}\" \n                           placeholder=\"{{$ctrl.getEmailText()}}\" \n                           ng-model=\"$ctrl.email\" \n                           required/>\n                    <span class=\"tos-container\">\n                       <input type=\"checkbox\"\n                              ng-model=\"$ctrl.termsOfService\"/>\n                        <span ng-bind-html=\"$ctrl.getTermsOfServiceText()\"></span>\n                    </span>\n                   <input type=\"submit\" \n                           name=\"submitButton\"\n                           class=\"sign-up-create-button copper-button {{$ctrl.getActivationStyle()}}{{$ctrl.getTitleClass()}}\"\n                           value=\"{{$ctrl.getSignUpText()}}\"/>\n                    <div class=\"signup-status-text\" ng-if=\"$ctrl.statusText.length > 0\">{{$ctrl.statusText}}</div>\n\t\t\t    </form>\n        "
});