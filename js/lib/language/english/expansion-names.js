"use strict";

var EnglishExpansionNames = {};

getValues(Expansions).forEach(function(expansion) {
    return EnglishExpansionNames[expansion] = expansion.name;
});