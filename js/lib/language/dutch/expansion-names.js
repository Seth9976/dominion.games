"use strict";

var DutchExpansionNames = {};

getValues(Expansions).forEach(function(expansion) {
    return DutchExpansionNames[expansion] = expansion.name;
});