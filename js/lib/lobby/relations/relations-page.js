"use strict";

webclient.component("relationsPage", {
    controller: ['relations', function(relations) {
        var self = this;
        self.friendToAdd = "";
        self.userToBlock = "";

        self.isSelected = function(t) {
            return relations.getSelectedTab() === t;
        };
        self.isFriends = function() {
            return self.isSelected(RELATION_TABS.FRIENDS);
        };
        self.isBlacklist = function() {
            return self.isSelected(RELATION_TABS.BLACKLIST);
        };

        self.addFriend = function() {
            if (self.friendToAdd === "") return;
            relations.addFriend(self.friendToAdd);
            self.friendToAdd = "";
        };

        self.blockUser = function() {
            if (self.userToBlock === "") return;
            relations.addToBlacklist(self.userToBlock);
            self.userToBlock = "";
        };

        self.getUsernameText = function() {
            return getPhrase(Phrases.USERNAME);
        };
        self.getAddText = function() {
            return getPhrase(Phrases.ADD);
        };

        self.setFriends = function() {
            return relations.selectTab(RELATION_TABS.FRIENDS);
        };
        self.setBlacklist = function() {
            return relations.selectTab(RELATION_TABS.BLACKLIST);
        };

        self.getFriendsText = function() {
            return getPhrase(Phrases.FRIENDS);
        };
        self.getBlacklistText = function() {
            return getPhrase(Phrases.BLACKLIST);
        };
    }],
    template: "\n            <div class=\"relations-page unselectable\">\n                <div class=\"relations-page-header-container\">\n                    <button class=\"lobby-button oval-button larger-font\"\n                            ng-class=\"{active: $ctrl.isFriends()}\"\n                            ng-click=\"$ctrl.setFriends()\">{{$ctrl.getFriendsText()}}</button>\n                    <button class=\"lobby-button oval-button larger-font\"\n                            ng-class=\"{active: $ctrl.isBlacklist()}\"\n                            ng-click=\"$ctrl.setBlacklist()\">{{$ctrl.getBlacklistText()}}</button>\n                </div>\n                <div class=\"relations-page-tables\">\n                    <friends-table ng-class=\"{'hide-table': $ctrl.isBlacklist()}\"></friends-table>\n                    <blacklist-table ng-class=\"{'hide-table': $ctrl.isFriends()}\"></blacklist-table>\n                </div>\n                <div class=\"add-relation-buttons\">\n                    <form class=\"add-relation-container\" ng-class=\"{'hide-table': $ctrl.isBlacklist()}\">\n                        <input type=\"text\" \n                               class=\"relation-input\" \n                               name=\"username\" \n                               placeholder=\"{{$ctrl.getUsernameText()}}\"\n                               ng-model=\"$ctrl.friendToAdd\"/>                        \n                        <input type=\"submit\" class=\"stone-button add-relation-button\"\n                                ng-click=\"$ctrl.addFriend()\" value=\"{{$ctrl.getAddText()}}\">\n                    </form>\n                    <form class=\"add-relation-container\" ng-class=\"{'hide-table': $ctrl.isFriends()}\">\n                        <input type=\"text\" \n                               class=\"relation-input\" \n                               name=\"username\" \n                               placeholder=\"{{$ctrl.getUsernameText()}}\"\n                               ng-model=\"$ctrl.userToBlock\"/>                        \n                        <input type=\"submit\" class=\"copper-button add-relation-button\"\n                                ng-click=\"$ctrl.blockUser()\" value=\"{{$ctrl.getAddText()}}\">\n                    </form>\n                </div>\n            </div>\n            "
});