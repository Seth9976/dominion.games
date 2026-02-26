"use strict";

var _slicedToArray = function() {
    function sliceIterator(arr, i) {
        var _arr = [];
        var _n = true;
        var _d = false;
        var _e = undefined;
        try {
            for (var _i = arr[Symbol.iterator](), _s; !(_n = (_s = _i.next()).done); _n = true) {
                _arr.push(_s.value);
                if (i && _arr.length === i) break;
            }
        } catch (err) {
            _d = true;
            _e = err;
        } finally {
            try {
                if (!_n && _i["return"]) _i["return"]();
            } finally {
                if (_d) throw _e;
            }
        }
        return _arr;
    }
    return function(arr, i) {
        if (Array.isArray(arr)) {
            return arr;
        } else if (Symbol.iterator in Object(arr)) {
            return sliceIterator(arr, i);
        } else {
            throw new TypeError("Invalid attempt to destructure non-iterable instance");
        }
    };
}();

webclient.service("kingdomService", ['$rootScope', 'tableService', function($rootScope, tableService) {
    var self = this;
    var scope = $rootScope.$new(true);
    self.selectionMode = CardNames.BACK; // Represents whether we're selecting bane / mouse - using card simplifies things.
    self.resetMode = function() {
        self.selectionMode = CardNames.BACK;
    };

    self.maxCards = 10;
    self.maxLandscapes = 4;
    self.lastSeenKingdom = null;

    self.kingdomIsDefault = function() {
        var kingdom = tableService.getRuleValue(TableRuleIds.REQUIRED_CARDS);
        var specialRules = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES);

        return kingdom.length === 2 && kingdom.every(function(slot) {
            return slot instanceof RequiredLandscapeTypes;
        }) && kingdom[0].landscapeTypes === LANDSCAPE_TYPES.ALL && kingdom[1].landscapeTypes === LANDSCAPE_TYPES.ALL - LANDSCAPE_TYPES.WAY && specialRules.isDefault();
    };

    self.allowedBaneSelection = function(card) {
        return !card.isLandscape() && card.cost.coin >= 2 && card.cost.coin <= 3 && card.cost.potion === 0 && card.cost.debt === 0;
    };
    self.allowedFerrymanSelection = function(card) {
        return !card.isLandscape() && card.cost.coin >= 3 && card.cost.coin <= 4 && card.cost.potion === 0 && card.cost.debt === 0;
    };
    self.allowedRiverboatSelection = function(card) {
        return !card.isLandscape() && card.cost.coin === 5 && card.cost.potion === 0 && card.cost.debt === 0 && card.types.includes(Types.ACTION) && !card.types.includes(Types.DURATION);
    };
    self.allowedMouseToySelection = function(card) {
        return self.allowedBaneSelection(card) && card.types.includes(Types.ACTION) && !card.types.includes(Types.DURATION);
    };
    self.allowedObeliskSelection = function(card) {
        return !card.isLandscape() && card.types.some(function(type) {
            return type === Types.ACTION;
        });
    };
    self.allowedTraitSelection = function(card) {
        return !card.isLandscape() && card.types.some(function(type) {
            return type === Types.ACTION || type === Types.TREASURE;
        });
    };

    var kingdomCardCount = function kingdomCardCount(kingdom) {
        return kingdom.filter(function(c) {
            return c instanceof RequiredCard && !c.cardName.isLandscape();
        }).length;
    };
    var kingdomCardSlotCount = function kingdomCardSlotCount(kingdom) {
        return kingdomCardCount(kingdom) + kingdom.filter(function(c) {
            return c instanceof RequiredExpansion;
        }).length;
    };
    var kingdomLandscapeCount = function kingdomLandscapeCount(kingdom) {
        return kingdom.filter(function(c) {
            return c instanceof RequiredCard && c.cardName.isLandscape();
        }).length;
    };
    var kingdomLandscapeSlotCount = function kingdomLandscapeSlotCount(kingdom) {
        return kingdom.filter(function(c) {
            return c instanceof RequiredLandscapeTypes;
        }).length + kingdomLandscapeCount(kingdom);
    };

    var removeLandscapeSlot = function removeLandscapeSlot(kingdom, specialRules, slotIndex) {
        var landscapeSlots = kingdom.filter(function(s) {
            return "landscapeTypes" in s;
        });
        var index = kingdom.indexOf(landscapeSlots[slotIndex]);
        kingdom.splice(index, 1);

        var _self$allyLiaisonChec = self.allyLiaisonCheck(kingdom, specialRules, true);

        var _self$allyLiaisonChec2 = _slicedToArray(_self$allyLiaisonChec, 2);

        kingdom = _self$allyLiaisonChec2[0];
        specialRules = _self$allyLiaisonChec2[1];

        return [kingdom, specialRules];
    };

    var undefinedOrNull = function undefinedOrNull(o) {
        return isUndefined(o) || o === null;
    };

    var removeCardFromKingdom = function removeCardFromKingdom(card, kingdom, specialRules) {
        if (undefinedOrNull(card)) return [kingdom, specialRules];

        if (card === CardNames.YOUNG_WITCH && !undefinedOrNull(specialRules.baneCard)) {
            var _removeCardFromKingdo = removeCardFromKingdom(specialRules.baneCard, kingdom, specialRules);

            var _removeCardFromKingdo2 = _slicedToArray(_removeCardFromKingdo, 2);

            kingdom = _removeCardFromKingdo2[0];
            specialRules = _removeCardFromKingdo2[1];
        }
        if (card === CardNames.FERRYMAN && !undefinedOrNull(specialRules.ferrymanCard)) {
            var _removeCardFromKingdo3 = removeCardFromKingdom(specialRules.ferrymanCard, kingdom, specialRules);

            var _removeCardFromKingdo4 = _slicedToArray(_removeCardFromKingdo3, 2);

            kingdom = _removeCardFromKingdo4[0];
            specialRules = _removeCardFromKingdo4[1];
        }
        if (card === CardNames.RIVERBOAT && !undefinedOrNull(specialRules.riverboatCard)) {
            var _removeCardFromKingdo5 = removeCardFromKingdom(specialRules.riverboatCard, kingdom, specialRules);

            var _removeCardFromKingdo6 = _slicedToArray(_removeCardFromKingdo5, 2);

            kingdom = _removeCardFromKingdo6[0];
            specialRules = _removeCardFromKingdo6[1];
        }
        if (card === CardNames.WAY_OF_THE_MOUSE && !undefinedOrNull(specialRules.mouseToy)) {
            var _removeCardFromKingdo7 = removeCardFromKingdom(specialRules.mouseToy, kingdom, specialRules);

            var _removeCardFromKingdo8 = _slicedToArray(_removeCardFromKingdo7, 2);

            kingdom = _removeCardFromKingdo8[0];
            specialRules = _removeCardFromKingdo8[1];
        }
        if (card === CardNames.OBELISK && !undefinedOrNull(specialRules.obeliskPile)) {
            specialRules.obeliskPile = null;
            specialRules.removeRule(SetupRuleIds.OBELISK);
        }
        if (card === CardNames.DRUID && !undefinedOrNull(specialRules.druidBoons)) {
            specialRules.druidBoons = null;
            specialRules.removeRule(SetupRuleIds.DRUID);
        }
        if (card.isTrait() && specialRules.traitTargets.has(card)) {
            specialRules.traitTargets.delete(card);
        }

        var kgdIdx = kingdom.findIndex(function(c) {
            return c instanceof RequiredCard && c.cardName === card;
        });

        if (kgdIdx > -1 && self.selectionMode !== CardNames.OBELISK && !self.selectionMode.isTrait()) {
            kingdom.splice(kgdIdx, 1);
        }

        if (card === specialRules.baneCard) {
            specialRules.baneCard = null;
            specialRules.removeRule(SetupRuleIds.YOUNG_WITCH);
        }

        if (card === specialRules.ferrymanCard) {
            specialRules.ferrymanCard = null;
            specialRules.removeRule(SetupRuleIds.FERRYMAN);
        }

        if (card === specialRules.riverboatCard) {
            specialRules.riverboatCard = null;
            specialRules.removeRule(SetupRuleIds.RIVERBOAT);
        }

        if (card === specialRules.mouseToy) {
            specialRules.mouseToy = null;
            specialRules.removeRule(SetupRuleIds.MOUSE);
        }

        if (card === specialRules.obeliskPile) {
            specialRules.obeliskPile = null;
            specialRules.removeRule(SetupRuleIds.OBELISK);
        }

        if (specialRules.obeliskPile === CardNames.RUIN_PILE && card.isLooter()) {
            if (!self.getPilesAndCards(kingdom, specialRules).aSpPiles.includes(CardNames.RUIN_PILE)) {
                specialRules.obeliskPile = null;
                specialRules.removeRule(SetupRuleIds.OBELISK);
            }
        }

        specialRules.traitTargets.forEach(function(traitTarget, trait) {
            if (traitTarget === card) specialRules.traitTargets.delete(trait);
        });

        var _self$allyLiaisonChec3 = self.allyLiaisonCheck(kingdom, specialRules);

        var _self$allyLiaisonChec4 = _slicedToArray(_self$allyLiaisonChec3, 2);

        kingdom = _self$allyLiaisonChec4[0];
        specialRules = _self$allyLiaisonChec4[1];

        return [kingdom, specialRules];
    };

    self.removeExpansion = function(expansion) {
        var kingdom = tableService.getRuleValue(TableRuleIds.REQUIRED_CARDS);
        var i = kingdom.findIndex(function(c) {
            return c instanceof RequiredExpansion && c.expansion === expansion.expansion;
        });
        if (i > -1) {
            kingdom.splice(i, 1);
            tableService.changeRule(new TableRule(TableRuleIds.REQUIRED_CARDS, -1, kingdom));
        }
        // no allyLiaisonCheck necessary
    };

    var isAllySlot = function isAllySlot(slot) {
        return slot instanceof RequiredCard && slot.cardName.isAlly();
    };

    var isLiaisonSlot = function isLiaisonSlot(slot) {
        return slot instanceof RequiredCard && self.pileToCards(slot.cardName).some(function(c) {
            return c.isLiaison();
        });
    };

    var isLiaison = function isLiaison(card) {
        return isDefined(card) && card !== null && card.isLiaison();
    };

    var hasLiaison = function hasLiaison(kingdom, specialRules) {
        return kingdom.some(isLiaisonSlot) || isLiaison(specialRules.baneCard) || isLiaison(specialRules.mouseToy) || isLiaison(specialRules.ferrymanCard) || isLiaison(specialRules.riverboatCard);
    };

    var hasAlly = function hasAlly(kingdom) {
        return kingdom.some(isAllySlot);
    };

    // checks if kingdom has Liaison, or one could be added, assuming an Ally is there
    var canHaveLiaison = function canHaveLiaison(kingdom, specialRules) {
        return kingdomCardSlotCount(kingdom) < self.maxCards || kingdom.some(function(slot) {
            return slot instanceof RequiredExpansion && slot.expansion === Expansions.ALLIES;
        }) || hasLiaison(kingdom, specialRules);
    };

    // checks if kingdom has an Ally, or one could be added, assuming a Liaison is there
    var canHaveAlly = function canHaveAlly(kingdom) {
        return kingdomLandscapeSlotCount(kingdom) < self.maxLandscapes || // we will replace a RequiredLandscapeTypes slot if necessary 
            hasAlly(kingdom);
    };

    //checks if the kingdom can support a Liaison/Ally pair (existing or adding missing parts if necessary)
    self.canHaveLiaisonAndAlly = function(kingdom, specialRules) {
        return canHaveLiaison(kingdom, specialRules) && canHaveAlly(kingdom);
    };

    self.removeAllLiaisonsFromKingdom = function(kingdom, specialRules) {
        // simple removal is possible (no removeCardFromKingdom), because Liaisons don't have special setup except Allies
        kingdom = kingdom.filter(function(slot) {
            return !isLiaisonSlot(slot);
        });
        if (isLiaison(specialRules.baneCard)) specialRules.baneCard = null;
        if (isLiaison(specialRules.mouseToy)) specialRules.mouseToy = null;
        if (isLiaison(specialRules.ferrymanCard)) specialRules.ferrymanCard = null;
        if (isLiaison(specialRules.riverboatCard)) specialRules.riverboatCard = null;
        return [kingdom, specialRules];
    };

    self.allyLiaisonCheck = function(kingdom, specialRules) {
        var removalBias = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : false;

        var kingdomRequiresAlly = hasAlly(kingdom);

        if (kingdomRequiresAlly) {
            if (!canHaveLiaison(kingdom, specialRules)) {
                kingdom = kingdom.filter(function(slot) {
                    return !isAllySlot(slot);
                });
            }
        }
        return [kingdom, specialRules];
    };

    // returns the input value (as 1 element array) except when input is a randomizer for a split pile, then it returns the content of the split pile
    self.pileToCards = function(card) {
        var splitPiles = [{
            randomizer: CardNames.PRIZE_PILE,
            cards: [CardNames.DIADEM, CardNames.BAG_OF_GOLD, CardNames.PRINCESS, CardNames.FOLLOWER, CardNames.TRUSTY_STEED]
        }, {
            randomizer: CardNames.REWARDS_PILE,
            cards: [CardNames.COURSER, CardNames.RENOWN, CardNames.CORONET, CardNames.DEMESNE, CardNames.HOUSECARL, CardNames.HUGE_TURNIP]
        }, {
            randomizer: CardNames.KNIGHTS,
            cards: [CardNames.DAME_ANNA, CardNames.DAME_JOSEPHINE, CardNames.DAME_MOLLY, CardNames.DAME_NATALIE, CardNames.DAME_SYLVIA, CardNames.SIR_BAILEY, CardNames.SIR_DESTRY, CardNames.SIR_MARTIN, CardNames.SIR_MICHAEL, CardNames.SIR_VANDER]
        }, {
            randomizer: CardNames.RUIN_PILE,
            cards: [CardNames.ABANDONED_MINE, CardNames.RUINED_LIBRARY, CardNames.RUINED_MARKET, CardNames.RUINED_VILLAGE, CardNames.SURVIVORS]
        }, {
            randomizer: CardNames.CASTLES,
            cards: [CardNames.HUMBLE_CASTLE, CardNames.CRUMBLING_CASTLE, CardNames.SMALL_CASTLE, CardNames.HAUNTED_CASTLE, CardNames.OPULENT_CASTLE, CardNames.SPRAWLING_CASTLE, CardNames.GRAND_CASTLE, CardNames.KINGS_CASTLE]
        }, {
            randomizer: CardNames.CATAPULT,
            cards: [CardNames.CATAPULT, CardNames.ROCKS]
        }, {
            randomizer: CardNames.ENCAMPMENT,
            cards: [CardNames.ENCAMPMENT, CardNames.PLUNDER]
        }, {
            randomizer: CardNames.GLADIATOR,
            cards: [CardNames.GLADIATOR, CardNames.FORTUNE]
        }, {
            randomizer: CardNames.PATRICIAN,
            cards: [CardNames.PATRICIAN, CardNames.EMPORIUM]
        }, {
            randomizer: CardNames.SETTLERS,
            cards: [CardNames.SETTLERS, CardNames.BUSTLING_VILLAGE]
        }, {
            randomizer: CardNames.AUGUR_PILE,
            cards: [CardNames.HERB_GATHERER, CardNames.ACOLYTE, CardNames.SORCERESS, CardNames.SIBYL]
        }, {
            randomizer: CardNames.CLASH_PILE,
            cards: [CardNames.BATTLE_PLAN, CardNames.ARCHER, CardNames.WARLORD, CardNames.TERRITORY]
        }, {
            randomizer: CardNames.FORT_PILE,
            cards: [CardNames.TENT, CardNames.GARRISON, CardNames.HILL_FORT, CardNames.STRONGHOLD]
        }, {
            randomizer: CardNames.ODYSSEY_PILE,
            cards: [CardNames.OLD_MAP, CardNames.VOYAGE, CardNames.SUNKEN_TREASURE, CardNames.DISTANT_SHORE]
        }, {
            randomizer: CardNames.TOWNSFOLK_PILE,
            cards: [CardNames.TOWN_CRIER, CardNames.BLACKSMITH, CardNames.MILLER, CardNames.ELDER]
        }, {
            randomizer: CardNames.WIZARD_PILE,
            cards: [CardNames.STUDENT, CardNames.CONJURER, CardNames.SORCERER, CardNames.LICH]
        }, {
            randomizer: CardNames.SAUNA,
            cards: [CardNames.SAUNA, CardNames.AVANTO]
        }];
        var splitPile = splitPiles.filter(function(sp) {
            return sp.randomizer === card;
        });
        if (splitPile.length > 0) {
            return splitPile[0].cards;
        } else {
            return [card];
        }
    };

    var causesPotion = function causesPotion(card) {
        return card.cost.potion > 0;
    };

    // returns an object with 5 members, reflecting the selection choices and their consequences
    // adding non-supply piles later as necessary
    //
    // kgdPiles: array of randomizer cards for kingdom piles (incl. bane card)
    // basPiles: array of the base piles in the game
    // aSpPiles: array of additional supply piles (currently only RUIN_PILE or empty)
    //     these together are the supply piles
    // allCards: array of all cards in the game (currently not including cards from non-supply piles)
    // allCSOs : all card shaped objects in the game ***currently only adds standard landscapes from the kingdom 

    self.getPilesAndCards = function(kingdom, specialRules) {
        var result = {};
        result.kgdPiles = kingdom.filter(function(c) {
            return c instanceof RequiredCard;
        }).map(function(c) {
            return c.cardName;
        }).filter(function(cName) {
            return !cName.isLandscape();
        });
        if (!undefinedOrNull(specialRules.baneCard)) result.kgdPiles.push(specialRules.baneCard);
        if (!undefinedOrNull(specialRules.ferrymanCard)) result.kgdPiles.push(specialRules.ferrymanCard);

        result.basPiles = [CardNames.ESTATE, CardNames.DUCHY, CardNames.PROVINCE, CardNames.COPPER, CardNames.SILVER, CardNames.GOLD, CardNames.CURSE];
        if (specialRules.useColonies === TernaryField.YES) result.basPiles.push(CardNames.COLONY, CardNames.PLATINUM);

        result.aSpPiles = [];

        result.allCards = [].concat(result.kgdPiles, result.basPiles).flatMap(function(pile) {
            return self.pileToCards(pile);
        });
        if (!undefinedOrNull(specialRules.mouseToy)) result.allCards.push(specialRules.mouseToy);
        if (!undefinedOrNull(specialRules.riverboatCard)) result.allCards.push(specialRules.riverboatCard);

        if (result.allCards.some(function(card) {
                return causesPotion(card);
            })) {
            result.basPiles.push(CardNames.POTION);
            result.allCards.push(CardNames.POTION);
        }

        if (result.allCards.some(function(card) {
                return card.isLooter();
            })) {
            result.aSpPiles.push(CardNames.RUIN_PILE);
            result.allCards = result.allCards.concat(self.pileToCards(CardNames.RUIN_PILE));
        }

        result.allCSOs = result.allCards.concat(kingdom.filter(function(c) {
            return c instanceof RequiredCard;
        }).map(function(c) {
            return c.cardName;
        }).filter(function(cName) {
            return cName.isLandscape();
        }));

        return result;
    };

    var cardCantGoInKingdom = function cardCantGoInKingdom(card, kingdom, specialRules) {

        // this may get here because Ruins can be selected as the Obelisk pile
        if (card === CardNames.RUIN_PILE && self.selectionMode !== CardNames.OBELISK) return true;

        if (self.selectionMode === CardNames.DRUID) {
            return !undefinedOrNull(specialRules.druidBoons) && specialRules.druidBoons.includes(card);
        }

        if (card.isAlly()) {
            return !self.canHaveLiaisonAndAlly(kingdom, specialRules) || kingdom.some(function(slot) {
                return slot instanceof RequiredCard && slot.cardName === card;
            });
        }

        if (self.selectionMode === CardNames.BACK) {
            if (card.isLandscape() && kingdomLandscapeCount(kingdom) === self.maxLandscapes) return true;

            if (!card.isLandscape() && kingdomCardSlotCount(kingdom) === self.maxCards) return true;
        }

        if (self.selectionMode.isTrait()) {
            if (!self.allowedTraitSelection(card)) return true;
            var _iteratorNormalCompletion = true;
            var _didIteratorError = false;
            var _iteratorError = undefined;

            try {
                for (var _iterator = specialRules.traitTargets[Symbol.iterator](), _step; !(_iteratorNormalCompletion = (_step = _iterator.next()).done); _iteratorNormalCompletion = true) {
                    var _step$value = _slicedToArray(_step.value, 2),
                        key = _step$value[0],
                        traitTarget = _step$value[1];

                    if (traitTarget === card && key !== self.selectionMode) return true;
                }
            } catch (err) {
                _didIteratorError = true;
                _iteratorError = err;
            } finally {
                try {
                    if (!_iteratorNormalCompletion && _iterator.return) {
                        _iterator.return();
                    }
                } finally {
                    if (_didIteratorError) {
                        throw _iteratorError;
                    }
                }
            }

            return false;
        }

        var pilesAndCards = self.getPilesAndCards(kingdom, specialRules);

        if (self.selectionMode === CardNames.OBELISK) {
            if (pilesAndCards.kgdPiles.concat(pilesAndCards.aSpPiles).includes(card)) return false;
            self.selectionMode = CardNames.BACK;
            var cantBeAdded = cardCantGoInKingdom(card, kingdom, specialRules);
            self.selectionMode = CardNames.OBELISK;
            return cantBeAdded;
        }

        var cardCards = self.pileToCards(card);

        return cardCards.some(function(cCard) {
            return pilesAndCards.allCSOs.includes(cCard);
        });
    };

    self.asPile = function() {
        return self.selectionMode !== CardNames.WAY_OF_THE_MOUSE && self.selectionMode !== CardNames.RIVERBOAT;
    };

    self.cardCantGoInKingdom = function(card) {
        var kingdom = tableService.getRuleValue(TableRuleIds.REQUIRED_CARDS);
        var specialRules = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES);
        return cardCantGoInKingdom(card, kingdom, specialRules);
    };

    self.removeSpecialCard = function() {
        var kingdom = tableService.getRuleValue(TableRuleIds.REQUIRED_CARDS);
        var specialRules = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES);
        switch (self.selectionMode) {
            case CardNames.YOUNG_WITCH:
                var _removeCardFromKingdo9 = removeCardFromKingdom(specialRules.baneCard, kingdom, specialRules);

                var _removeCardFromKingdo10 = _slicedToArray(_removeCardFromKingdo9, 2);

                kingdom = _removeCardFromKingdo10[0];
                specialRules = _removeCardFromKingdo10[1];

                break;
            case CardNames.FERRYMAN:
                var _removeCardFromKingdo11 = removeCardFromKingdom(specialRules.ferrymanCard, kingdom, specialRules);

                var _removeCardFromKingdo12 = _slicedToArray(_removeCardFromKingdo11, 2);

                kingdom = _removeCardFromKingdo12[0];
                specialRules = _removeCardFromKingdo12[1];

                break;
            case CardNames.RIVERBOAT:
                var _removeCardFromKingdo13 = removeCardFromKingdom(specialRules.riverboatCard, kingdom, specialRules);

                var _removeCardFromKingdo14 = _slicedToArray(_removeCardFromKingdo13, 2);

                kingdom = _removeCardFromKingdo14[0];
                specialRules = _removeCardFromKingdo14[1];

                break;
            case CardNames.WAY_OF_THE_MOUSE:
                var _removeCardFromKingdo15 = removeCardFromKingdom(specialRules.mouseToy, kingdom, specialRules);

                var _removeCardFromKingdo16 = _slicedToArray(_removeCardFromKingdo15, 2);

                kingdom = _removeCardFromKingdo16[0];
                specialRules = _removeCardFromKingdo16[1];

                break;
            case CardNames.OBELISK:
                specialRules.obeliskPile = null;
                specialRules.removeRule(SetupRuleIds.OBELISK);
                break;
        }

        if (specialRules.traitTargets.has(self.selectionMode)) specialRules.traitTargets.delete(self.selectionMode);

        tableService.changeRule(new TableRule(TableRuleIds.REQUIRED_CARDS, -1, kingdom));
        tableService.changeRule(new TableRule(TableRuleIds.SPECIAL_KINGDOM_RULES, -1, specialRules));
    };

    var addCardToKingdom = function addCardToKingdom(card, kingdom, specialRules) {
        var allowRemoval = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : true;


        if (cardCantGoInKingdom(card, kingdom, specialRules)) {
            if (allowRemoval) {;

                var _removeCardFromKingdo17 = removeCardFromKingdom(card, kingdom, specialRules);

                var _removeCardFromKingdo18 = _slicedToArray(_removeCardFromKingdo17, 2);

                kingdom = _removeCardFromKingdo18[0];
                specialRules = _removeCardFromKingdo18[1];
            }
        } else {
            switch (self.selectionMode) {
                case CardNames.BACK:
                    if (kingdomCardSlotCount(kingdom) < self.maxCards) {
                        var newCard = new RequiredCard(card);
                        kingdom.splice(kingdomCardCount(kingdom), 0, newCard);
                    }
                    break;
                case CardNames.YOUNG_WITCH:
                    if (specialRules.baneCard === card) {
                        if (allowRemoval) {;

                            var _removeCardFromKingdo19 = removeCardFromKingdom(card, kingdom, specialRules);

                            var _removeCardFromKingdo20 = _slicedToArray(_removeCardFromKingdo19, 2);

                            kingdom = _removeCardFromKingdo20[0];
                            specialRules = _removeCardFromKingdo20[1];
                        }
                    } else {
                        var _removeCardFromKingdo21 = removeCardFromKingdom(specialRules.baneCard, kingdom, specialRules);

                        var _removeCardFromKingdo22 = _slicedToArray(_removeCardFromKingdo21, 2);

                        kingdom = _removeCardFromKingdo22[0];
                        specialRules = _removeCardFromKingdo22[1];

                        specialRules.setRuleValue(SetupRuleIds.YOUNG_WITCH, card);
                    }
                    break;
                case CardNames.FERRYMAN:
                    if (specialRules.ferrymanCard === card) {
                        if (allowRemoval) {;

                            var _removeCardFromKingdo23 = removeCardFromKingdom(card, kingdom, specialRules);

                            var _removeCardFromKingdo24 = _slicedToArray(_removeCardFromKingdo23, 2);

                            kingdom = _removeCardFromKingdo24[0];
                            specialRules = _removeCardFromKingdo24[1];
                        }
                    } else {
                        var _removeCardFromKingdo25 = removeCardFromKingdom(specialRules.ferrymanCard, kingdom, specialRules);

                        var _removeCardFromKingdo26 = _slicedToArray(_removeCardFromKingdo25, 2);

                        kingdom = _removeCardFromKingdo26[0];
                        specialRules = _removeCardFromKingdo26[1];

                        specialRules.setRuleValue(SetupRuleIds.FERRYMAN, card);
                    }
                    break;
                case CardNames.RIVERBOAT:
                    if (specialRules.riverboatCard === card) {
                        if (allowRemoval) {;

                            var _removeCardFromKingdo27 = removeCardFromKingdom(card, kingdom, specialRules);

                            var _removeCardFromKingdo28 = _slicedToArray(_removeCardFromKingdo27, 2);

                            kingdom = _removeCardFromKingdo28[0];
                            specialRules = _removeCardFromKingdo28[1];
                        }
                    } else {
                        var _removeCardFromKingdo29 = removeCardFromKingdom(specialRules.riverboatCard, kingdom, specialRules);

                        var _removeCardFromKingdo30 = _slicedToArray(_removeCardFromKingdo29, 2);

                        kingdom = _removeCardFromKingdo30[0];
                        specialRules = _removeCardFromKingdo30[1];

                        specialRules.setRuleValue(SetupRuleIds.RIVERBOAT, card);
                    }
                    break;
                case CardNames.WAY_OF_THE_MOUSE:
                    if (specialRules.mouseToy === card) {
                        if (allowRemoval) {;

                            var _removeCardFromKingdo31 = removeCardFromKingdom(card, kingdom, specialRules);

                            var _removeCardFromKingdo32 = _slicedToArray(_removeCardFromKingdo31, 2);

                            kingdom = _removeCardFromKingdo32[0];
                            specialRules = _removeCardFromKingdo32[1];
                        }
                    } else {
                        var _removeCardFromKingdo33 = removeCardFromKingdom(specialRules.mouseToy, kingdom, specialRules);

                        var _removeCardFromKingdo34 = _slicedToArray(_removeCardFromKingdo33, 2);

                        kingdom = _removeCardFromKingdo34[0];
                        specialRules = _removeCardFromKingdo34[1];

                        specialRules.setRuleValue(SetupRuleIds.MOUSE, card);
                    }
                    break;
                case CardNames.OBELISK:
                    if (specialRules.obeliskPile === card) {
                        if (allowRemoval) specialRules.obeliskPile = null;
                        specialRules.removeRule(SetupRuleIds.OBELISK);
                    } else {
                        var pilesAndCards = self.getPilesAndCards(kingdom, specialRules);
                        // if the pile isn't there yet, we add it to the kingdom
                        if (!pilesAndCards.kgdPiles.concat(pilesAndCards.aSpPiles).includes(card)) {
                            self.selectionMode = CardNames.BACK;

                            var _addCardToKingdom = addCardToKingdom(card, kingdom, specialRules, false);

                            var _addCardToKingdom2 = _slicedToArray(_addCardToKingdom, 2);

                            kingdom = _addCardToKingdom2[0];
                            specialRules = _addCardToKingdom2[1];

                            self.selectionMode = CardNames.OBELISK;
                        }
                        specialRules.obeliskPile = card;
                        specialRules.setRuleValue(SetupRuleIds.OBELISK, card);
                    }
                    break;
                default:
                    if (self.selectionMode.isTrait()) {
                        specialRules.traitTargets.set(self.selectionMode, card);
                        var rememberMode = self.selectionMode;
                        self.selectionMode = CardNames.BACK;

                        var _addCardToKingdom3 = addCardToKingdom(card, kingdom, specialRules, false);

                        var _addCardToKingdom4 = _slicedToArray(_addCardToKingdom3, 2);

                        kingdom = _addCardToKingdom4[0];
                        specialRules = _addCardToKingdom4[1];

                        self.selectionMode = rememberMode;
                    }
                    break;
            }
        }

        var _self$allyLiaisonChec5 = self.allyLiaisonCheck(kingdom, specialRules);

        var _self$allyLiaisonChec6 = _slicedToArray(_self$allyLiaisonChec5, 2);

        kingdom = _self$allyLiaisonChec6[0];
        specialRules = _self$allyLiaisonChec6[1];

        return [kingdom, specialRules];
    };
    self.addExpansion = function(e) {
        var kingdom = tableService.getRuleValue(TableRuleIds.REQUIRED_CARDS);
        var specialRules = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES);
        if (kingdomCardSlotCount(kingdom) < self.maxCards) {
            var newCard = new RequiredExpansion(e);
            kingdom.splice(kingdomCardSlotCount(kingdom), 0, newCard);

            var _self$allyLiaisonChec7 = self.allyLiaisonCheck(kingdom, specialRules);

            var _self$allyLiaisonChec8 = _slicedToArray(_self$allyLiaisonChec7, 2);

            kingdom = _self$allyLiaisonChec8[0];
            specialRules = _self$allyLiaisonChec8[1];

            tableService.changeRule(new TableRule(TableRuleIds.REQUIRED_CARDS, -1, kingdom));
        }
    };
    var typeIsActive = function typeIsActive(t, slot) {
        return Math.floor(slot.landscapeTypes / t) % 2;
    };
    var activeTypeCount = function activeTypeCount(slot) {
        return Object.values(LANDSCAPE_TYPES).filter(function(t) {
            return typeIsActive(t, slot);
        }).length;
    };
    var addLandscapeToKingdom = function addLandscapeToKingdom(card, kingdom, specialRules) {
        var allowRemoval = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : true;

        if (self.selectionMode === CardNames.DRUID) {
            var boons = specialRules.getRuleValue(SetupRuleIds.DRUID);
            if (undefinedOrNull(boons)) {
                boons = [];
            }
            if (boons.includes(card)) {
                boons.splice(boons.indexOf(card), 1);
            } else {
                if (boons.length < 3) {
                    boons.push(card);
                }
            }
            specialRules.druidBoons = boons;
            specialRules.setRuleValue(SetupRuleIds.DRUID, boons);
        } else if (cardCantGoInKingdom(card, kingdom, specialRules)) {
            if (allowRemoval) removeCardFromKingdom(card, kingdom, specialRules);
        } else {
            var cardType = void 0;
            if (card.isEvent()) cardType = LANDSCAPE_TYPES.EVENT;
            else if (card.isLandmark()) cardType = LANDSCAPE_TYPES.LANDMARK;
            else if (card.isProject()) cardType = LANDSCAPE_TYPES.PROJECT;
            else if (card.isWay()) cardType = LANDSCAPE_TYPES.WAY;
            else if (card.isAlly()) {
                var existingAlly = kingdom.findIndex(function(s) {
                    return s instanceof RequiredCard && s.cardName.isAlly();
                });
                if (existingAlly > -1) {
                    kingdom[existingAlly] = new RequiredCard(card);
                } else {
                    kingdom.splice(kingdomCardSlotCount(kingdom) + kingdomLandscapeSlotCount(kingdom), 0, new RequiredCard(card));
                }

                var _self$allyLiaisonChec9 = self.allyLiaisonCheck(kingdom, specialRules);

                var _self$allyLiaisonChec10 = _slicedToArray(_self$allyLiaisonChec9, 2);

                kingdom = _self$allyLiaisonChec10[0];
                specialRules = _self$allyLiaisonChec10[1];

                return [kingdom, specialRules];
            } else if (card.isProphecy()) {
                var existingProphecy = kingdom.findIndex(function(s) {
                    return s instanceof RequiredCard && s.cardName.isProphecy();
                });
                if (existingProphecy > -1) {
                    kingdom[existingProphecy] = new RequiredCard(card); //need to do something here if Aproaching Army has a client side attack chosen and is removed
                    return [kingdom, specialRules];
                }
                //if no Prophecy exists yet, let the normal course run its way
                cardType = LANDSCAPE_TYPES.PROPHECY;
            }

            var slotValue = function slotValue(slot) {
                var max = Object.keys(LANDSCAPE_TYPES).length;
                if (typeIsActive(cardType, slot)) return max - activeTypeCount(slot);
                else return typeIsActive(LANDSCAPE_TYPES.NOTHING, slot) ? -1 : -2; // Ingix: reversed this, as repurposing a NOTHING slot is better than one that was definitely supposed to contain something else
            };

            var emptySlots = kingdom.filter(function(s) {
                return s instanceof RequiredLandscapeTypes;
            });
            if (emptySlots.length > 0) {
                var maxValue = -3;
                var bestSlot = void 0;
                emptySlots.forEach(function(s) {
                    if (slotValue(s) > maxValue) {
                        maxValue = slotValue(s);
                        bestSlot = s;
                    }
                });
                var index = kingdom.indexOf(bestSlot);
                kingdom[index] = new RequiredCard(card);
            } else {
                if (kingdomLandscapeCount(kingdom) < self.maxLandscapes) {
                    kingdom.splice(kingdomCardSlotCount(kingdom) + kingdomLandscapeCount(kingdom), 0, new RequiredCard(card));
                }
            }
        }

        var _self$allyLiaisonChec11 = self.allyLiaisonCheck(kingdom, specialRules);

        var _self$allyLiaisonChec12 = _slicedToArray(_self$allyLiaisonChec11, 2);

        kingdom = _self$allyLiaisonChec12[0];
        specialRules = _self$allyLiaisonChec12[1];

        return [kingdom, specialRules];
    };

    self.removeCard = function(card) {
        var kingdom = tableService.getRuleValue(TableRuleIds.REQUIRED_CARDS);
        var specialRules = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES);

        var _removeCardFromKingdo35 = removeCardFromKingdom(card, kingdom, specialRules);

        var _removeCardFromKingdo36 = _slicedToArray(_removeCardFromKingdo35, 2);

        kingdom = _removeCardFromKingdo36[0];
        specialRules = _removeCardFromKingdo36[1];

        tableService.changeRule(new TableRule(TableRuleIds.REQUIRED_CARDS, -1, kingdom));
        tableService.changeRule(new TableRule(TableRuleIds.SPECIAL_KINGDOM_RULES, -1, specialRules));
    };

    self.addCard = function(card) {
        var kingdom = tableService.getRuleValue(TableRuleIds.REQUIRED_CARDS);
        var specialRules = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES);

        var _addCardToKingdom5 = addCardToKingdom(card, kingdom, specialRules);

        var _addCardToKingdom6 = _slicedToArray(_addCardToKingdom5, 2);

        kingdom = _addCardToKingdom6[0];
        specialRules = _addCardToKingdom6[1];

        tableService.changeRule(new TableRule(TableRuleIds.REQUIRED_CARDS, -1, kingdom));
        tableService.changeRule(new TableRule(TableRuleIds.SPECIAL_KINGDOM_RULES, -1, specialRules));
    };

    self.addLandscape = function(card) {
        var kingdom = tableService.getRuleValue(TableRuleIds.REQUIRED_CARDS);
        var specialRules = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES);

        var _addLandscapeToKingdo = addLandscapeToKingdom(card, kingdom, specialRules);

        var _addLandscapeToKingdo2 = _slicedToArray(_addLandscapeToKingdo, 2);

        kingdom = _addLandscapeToKingdo2[0];
        specialRules = _addLandscapeToKingdo2[1];

        tableService.changeRule(new TableRule(TableRuleIds.REQUIRED_CARDS, -1, kingdom));
        tableService.changeRule(new TableRule(TableRuleIds.SPECIAL_KINGDOM_RULES, -1, specialRules));
    };

    self.addMultiple = function(cards) {
        var kingdom = tableService.getRuleValue(TableRuleIds.REQUIRED_CARDS);
        var specialRules = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES);
        cards.forEach(function(_ref, i) {
            var card = _ref.card,
                mode = _ref.mode;

            if (mode !== CardNames.BACK || i > 0) self.selectionMode = mode;
            var validator = void 0;
            switch (mode) {
                case CardNames.DRUID:
                    validator = function validator(card) {
                        return card.isBoon();
                    };
                    break;
                case CardNames.YOUNG_WITCH:
                    validator = self.allowedBaneSelection;
                    break;
                case CardNames.FERRYMAN:
                    validator = self.allowedFerrymanSelection;
                    break;
                case CardNames.RIVERBOAT:
                    validator = self.allowedRiverboatSelection;
                    break;
                case CardNames.WAY_OF_THE_MOUSE:
                    validator = self.allowedMouseToySelection;
                    break;
                case CardNames.OBELISK:
                    validator = self.allowedObeliskSelection;
                    break;
                default:
                    if (mode.isTrait()) validator = self.allowedTraitSelection;
                    else validator = function validator() {
                        return true;
                    };
                    break;
            }
            if (validator(card)) {
                if (card.isLandscape()) {;

                    var _addLandscapeToKingdo3 = addLandscapeToKingdom(card, kingdom, specialRules, false);

                    var _addLandscapeToKingdo4 = _slicedToArray(_addLandscapeToKingdo3, 2);

                    kingdom = _addLandscapeToKingdo4[0];
                    specialRules = _addLandscapeToKingdo4[1];
                } else {
                    var _addCardToKingdom7 = addCardToKingdom(card, kingdom, specialRules, false);

                    var _addCardToKingdom8 = _slicedToArray(_addCardToKingdom7, 2);

                    kingdom = _addCardToKingdom8[0];
                    specialRules = _addCardToKingdom8[1];
                }
            }
        });
        tableService.changeRule(new TableRule(TableRuleIds.REQUIRED_CARDS, -1, kingdom));
        tableService.changeRule(new TableRule(TableRuleIds.SPECIAL_KINGDOM_RULES, -1, specialRules));
    };

    self.removeLandscapeSlot = function(index) {
        var kingdom = tableService.getRuleValue(TableRuleIds.REQUIRED_CARDS);
        var specialRules = tableService.getRuleValue(TableRuleIds.SPECIAL_KINGDOM_RULES);

        var _removeLandscapeSlot = removeLandscapeSlot(kingdom, specialRules, index);

        var _removeLandscapeSlot2 = _slicedToArray(_removeLandscapeSlot, 2);

        kingdom = _removeLandscapeSlot2[0];
        specialRules = _removeLandscapeSlot2[1];

        tableService.changeRule(new TableRule(TableRuleIds.REQUIRED_CARDS, -1, kingdom));
        tableService.changeRule(new TableRule(TableRuleIds.SPECIAL_KINGDOM_RULES, -1, specialRules));
        tableService.changeRule(new TableRule(TableRuleIds.RATED_GAME, false));
    };

    self.stringifyKingdom = function(kingdomPiles, baneCard, ferrymanCard, riverboatCard, mouseCard, druidBoons, obeliskPile, traitTargets, hasShelters, hasColonies) {
        var stringify = function stringify(c) {
            var base = LANGUAGE.getCardName[c].singular.toLowerCase();
            if (c === CardNames.DRUID && !isUndefined(druidBoons)) base += " (" + druidBoons.map(stringify).join(", ") + ")";
            if (c === CardNames.OBELISK && !isUndefined(obeliskPile) && obeliskPile !== null) base += " (" + stringify(obeliskPile) + ")";
            if (c === CardNames.YOUNG_WITCH && !isUndefined(baneCard) && baneCard !== null) base += " (" + stringify(baneCard) + ")";
            if (c === CardNames.FERRYMAN && !isUndefined(ferrymanCard) && ferrymanCard !== null) base += " (" + stringify(ferrymanCard) + ")";
            if (c === CardNames.RIVERBOAT && !isUndefined(riverboatCard) && riverboatCard !== null) base += " (" + stringify(riverboatCard) + ")";
            if (c === CardNames.WAY_OF_THE_MOUSE && !isUndefined(mouseCard) && mouseCard !== null) base += " (" + stringify(mouseCard) + ")";
            if (c.isTrait()) {
                if (traitTargets.has(c) && traitTargets.get(c) !== CardNames.BACK) {
                    base += " (" + stringify(traitTargets.get(c)) + ")";
                }
            }

            return base;
        };
        var traitTargetList = [];
        var _iteratorNormalCompletion2 = true;
        var _didIteratorError2 = false;
        var _iteratorError2 = undefined;

        try {
            for (var _iterator2 = traitTargets.values()[Symbol.iterator](), _step2; !(_iteratorNormalCompletion2 = (_step2 = _iterator2.next()).done); _iteratorNormalCompletion2 = true) {
                var traitTarget = _step2.value;

                traitTargetList.push(traitTarget);
            }
        } catch (err) {
            _didIteratorError2 = true;
            _iteratorError2 = err;
        } finally {
            try {
                if (!_iteratorNormalCompletion2 && _iterator2.return) {
                    _iterator2.return();
                }
            } finally {
                if (_didIteratorError2) {
                    throw _iteratorError2;
                }
            }
        }

        var terms = kingdomPiles.filter(function(p) {
            return p !== obeliskPile && !traitTargetList.includes(p);
        }).map(stringify);
        if (hasShelters > -1) terms.push([LANGUAGE.getPhrase[Phrases.NO_SHELTERS], LANGUAGE.getPhrase[Phrases.SHELTERS]][hasShelters]);
        if (hasColonies > -1) terms.push([LANGUAGE.getPhrase[Phrases.NO_COLONIES], LANGUAGE.getPhrase[Phrases.COLONIES]][hasColonies]);
        return terms.join(", ");
    };

    self.updateLastSeenKingdom = function(gamestate) {
        var supplyPiles = gamestate.zones.filter(function(z) {
            return !isUndefined(z) && z instanceof SupplyCardZone;
        });
        var landscapePiles = gamestate.zones.filter(function(z) {
            return !isUndefined(z) && z instanceof SingleLandscapeZone;
        }).map(function(z) {
            return z.cardStacks[0].cards[0].cardName;
        });
        var banePile = supplyPiles.find(function(z) {
            return !isUndefined(z) && z.markers.some(function(m) {
                return m.type === PileMarkerTypes.BANE;
            });
        });
        banePile = isUndefined(banePile) ? null : banePile.pileName;
        var ferrymanCard = supplyPiles.find(function(z) {
            return !isUndefined(z) && z.markers.some(function(m) {
                return m.type === PileMarkerTypes.FERRYMAN;
            });
        });
        ferrymanCard = isUndefined(ferrymanCard) ? null : ferrymanCard.pileName;
        var riverboatCard = null;
        var kingdomPiles = supplyPiles.filter(function(z) {
            return !z.markers.some(function(m) {
                return m.type === PileMarkerTypes.BANE;
            });
        }).filter(function(p) {
            return p.pileName !== CardNames.RUIN_PILE;
        }).map(function(p) {
            return p.pileName;
        });
        var mouseCard = gamestate.zones.find(function(z) {
            return !isUndefined(z) && z instanceof MouseZone;
        });
        mouseCard = isUndefined(mouseCard) ? null : mouseCard.cardStacks[0].cards[0].cardName;
        var druidBoons = gamestate.zones.find(function(z) {
            return !isUndefined(z) && z instanceof DruidBoonZone;
        });
        druidBoons = isUndefined(druidBoons) ? null : druidBoons.cardStacks.map(function(s) {
            return s.cards[0].cardName;
        });
        var obeliskPile = gamestate.zones.find(function(z) {
            return !isUndefined(z) && z.markers.some(function(m) {
                return m.type === PileMarkerTypes.OBELISK;
            });
        });
        obeliskPile = isUndefined(obeliskPile) ? null : obeliskPile.pileName;
        var traitTargets = new Map();
        gamestate.zones.filter(function(z) {
            return z.attachedTrait !== CardNames.BACK;
        }).forEach(function(z) {
            traitTargets.set(z.attachedTrait, z.pileName);
        });

        var hasShelters = gamestate.cards.some(function(c) {
            return c.cardName === CardNames.NECROPOLIS;
        }) ? 1 : 0;
        var hasColonies = gamestate.cards.some(function(c) {
            return c.cardName === CardNames.PLATINUM;
        }) ? 1 : 0;

        self.lastSeenKingdom = self.stringifyKingdom(kingdomPiles.concat(landscapePiles), banePile, ferrymanCard, riverboatCard, mouseCard, druidBoons, obeliskPile, traitTargets, hasShelters, hasColonies);
    };
}]);