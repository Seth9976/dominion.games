"use strict";

webclient.component("tablesPage", {
    controller: ['tables', '$scope', function(tables, $scope) {
        var self = this;

        self.tables = tables;

        self.rawSummaries = tables.getSummaries();
        self.hostPrefix = "";

        var updateSummaries = function updateSummaries() {
            self.summaries = self.rawSummaries.filter(function(summary) {
                return (self.hostPrefix.length === 0 || summary.namedId.name.slice(0, self.hostPrefix.length) === self.hostPrefix) && (self.activePlayers.includes(summary.maxPlayers) || self.activePlayers.includes(4) && summary.maxPlayers === 4) && self.activeStatuses.includes(summary.status);
            });
            if (self.sortClass === sortOrders[1]) self.summaries.sort(function(a, b) {
                return a.spectators - b.spectators;
            });
            else if (self.sortClass === sortOrders[2]) self.summaries.sort(function(a, b) {
                return b.spectators - a.spectators;
            });
            else self.summaries.sort(function(a, b) {
                return a.namedId.name.localeCompare(b.namedId.name);
            });
            safeDigest($scope);
        };

        $scope.$on(Events.TABLES_OVERVIEW, function(event, data) {
            self.rawSummaries = data.filter(function(s) {
                return s.status !== TableStati.ABANDONED;
            });
            updateSummaries();
        });

        self.getHostText = function() {
            return getPhrase(Phrases.HOST);
        };
        self.getPlayText = function() {
            return getPhrase(Phrases.PLAY);
        };
        self.getSpectateText = function() {
            return getPhrase(Phrases.SPECTATE);
        };
        self.getTableStatusText = function(status) {
            return LANGUAGE.getTableStatus[status];
        };

        self.play = function(summary) {
            return tables.play(summary.tableId);
        };
        self.spectate = function(summary) {
            return tables.spectate(summary.tableId);
        };
        self.refresh = function() {
            return tables.refresh();
        };

        var tableStatuses = [TableStati.NEW, TableStati.RUNNING, TableStati.POST_GAME];
        self.getStatus = function(index) {
            return LANGUAGE.getTableStatus[tableStatuses[index]];
        };

        self.updatePrefix = function() {
            updateSummaries();
        };

        self.activePlayers = [2, 3, 4];
        self.playerIsActive = function(number) {
            return self.activePlayers.includes(number);
        };
        self.togglePlayers = function(number) {
            if (self.playerIsActive(number)) self.activePlayers.splice(self.activePlayers.indexOf(number), 1);
            else self.activePlayers.push(number);
            updateSummaries();
        };

        self.activeStatuses = [].concat(tableStatuses);
        self.statusIsActive = function(number) {
            return self.activeStatuses.includes(tableStatuses[number]);
        };
        self.toggleStatus = function(number) {
            var status = tableStatuses[number];
            if (self.statusIsActive(number)) self.activeStatuses.splice(self.activeStatuses.indexOf(status), 1);
            else self.activeStatuses.push(status);
            updateSummaries();
        };

        var sortOrders = ["", " sort-up", " sort-down"];
        self.sortClass = sortOrders[0];
        self.cycleSorts = function() {
            self.sortClass = sortOrders[(sortOrders.indexOf(self.sortClass) + 1) % sortOrders.length];
            updateSummaries();
        };
    }],
    template: "\n            <div class=\"tables-page unselectable\">\n                <table-starter></table-starter>\n                <div class=\"table-line sort-line\">\n                    <input type=\"text\" class=\"table-rule-text-input\" placeholder=\"{{::$ctrl.getHostText()}}\" ng-model=\"$ctrl.hostPrefix\" ng-change=\"$ctrl.updatePrefix()\"/>\n                    <div class=\"table-refresh\" ng-click=\"$ctrl.refresh()\"></div>\n                    <div class=\"table-line-sorter{{$ctrl.sortClass}}\" ng-click=\"$ctrl.cycleSorts()\"></div>\n                    <button class=\"lobby-button oval-button\" ng-class=\"{active: $ctrl.playerIsActive(2)}\" ng-click=\"$ctrl.togglePlayers(2)\">2P</button>\n                    <button class=\"lobby-button oval-button\" ng-class=\"{active: $ctrl.playerIsActive(3)}\" ng-click=\"$ctrl.togglePlayers(3)\">3P</button>\n                    <button class=\"lobby-button oval-button\" ng-class=\"{active: $ctrl.playerIsActive(4)}\" ng-click=\"$ctrl.togglePlayers(4)\">4P+</button>\n                    <button class=\"lobby-button oval-button\" ng-class=\"{active: $ctrl.statusIsActive(0)}\" ng-click=\"$ctrl.toggleStatus(0)\">{{$ctrl.getStatus(0)}}</button>\n                    <button class=\"lobby-button oval-button\" ng-class=\"{active: $ctrl.statusIsActive(1)}\" ng-click=\"$ctrl.toggleStatus(1)\">{{$ctrl.getStatus(1)}}</button>\n                    <button class=\"lobby-button oval-button\" ng-class=\"{active: $ctrl.statusIsActive(2)}\" ng-click=\"$ctrl.toggleStatus(2)\">{{$ctrl.getStatus(2)}}</button>\n                </div>\n                <div class=\"tables-list\">\n                    <div class=\"table-line\" ng-repeat=\"summary in $ctrl.summaries track by $index\">\n                        <div class=\"table-line-host\">{{summary.namedId.name}}</div>\n                        <div class=\"table-line-players\">\n                            <div class=\"table-line-person-button\" ng-repeat=\"i in [].constructor(summary.players) track by $index\"></div>\n                            <div class=\"table-line-bot-button\" ng-repeat=\"i in [].constructor(summary.bots) track by $index\"></div>\n                            <div class=\"table-line-person-empty-button\" ng-repeat=\"i in [].constructor(summary.maxPlayers - summary.players - summary.bots) track by $index\"></div>\n                        </div>\n                        <div class=\"table-line-spectators\"><span>{{summary.spectators}}</span></div>\n                        <div class=\"table-line-status\">{{$ctrl.getTableStatusText(summary.status)}}</div>\n                        <div\n                          class=\"table-line-play-button oval-button\"\n                          ng-class=\"{'disabled-button':!summary.isJoinable}\"\n                          ng-click=\"$ctrl.play(summary)\">{{$ctrl.getPlayText()}}</div>\n                        <div\n                          class=\"table-line-spectate-button oval-button\"\n                          ng-class=\"{'disabled-button':!summary.isObservable}\"\n                          ng-click=\"$ctrl.spectate(summary)\">{{$ctrl.getSpectateText()}}</div>\n                    </div>\n                </div>\n            </div>         \n            "
});