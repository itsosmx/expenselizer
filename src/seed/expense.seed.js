"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.main = main;
var client_1 = require("@prisma/client");
var date_fns_1 = require("date-fns");
require("dotenv/config");
var prisma = new client_1.PrismaClient();
var BASE_CATEGORIES = [
    "Groceries",
    "Transportation",
    "Dining Out",
    "Utilities",
    "Entertainment",
    "Health",
    "Rent",
    "Education",
    "Savings",
    "Income",
];
var EXPENSE_DESCRIPTIONS = [
    "Weekly grocery run",
    "Coffee with friends",
    "Ride share to office",
    "Streaming subscription",
    "Utility bill",
    "Gym membership",
    "Medication refill",
    "Dinner date",
    "Online course",
    "Movie night",
];
var INCOME_DESCRIPTIONS = [
    "Monthly salary",
    "Freelance project",
    "Bonus payout",
    "Refund",
    "Investment return",
];
var randomBetween = function (min, max) {
    return Math.round((Math.random() * (max - min) + min) * 100) / 100;
};
var randomDateWithinDays = function (days) {
    var start = (0, date_fns_1.subDays)(new Date(), days);
    return (0, date_fns_1.addDays)(start, Math.floor(Math.random() * days));
};
var pickRandom = function (items) { return items[Math.floor(Math.random() * items.length)]; };
function main(userId_1) {
    return __awaiter(this, arguments, void 0, function (userId, count) {
        var user, existingCategories, existingNames_1, categoriesToCreate, createdCategories, categories_1, fallbackCategory_1, _a, transactions, t, error_1;
        if (count === void 0) { count = 100; }
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 8, 9, 11]);
                    if (!userId) {
                        throw new Error("userId is required to seed expenses.");
                    }
                    return [4 /*yield*/, prisma.user.findUnique({ where: { id: userId } })];
                case 1:
                    user = _b.sent();
                    if (!user) {
                        throw new Error("User ".concat(userId, " not found."));
                    }
                    return [4 /*yield*/, prisma.category.findMany({ where: { userId: userId } })];
                case 2:
                    existingCategories = _b.sent();
                    existingNames_1 = new Set(existingCategories.map(function (category) { return category.name.toLowerCase(); }));
                    categoriesToCreate = BASE_CATEGORIES.filter(function (name) { return !existingNames_1.has(name.toLowerCase()); });
                    return [4 /*yield*/, Promise.all(categoriesToCreate.map(function (name) {
                            return prisma.category.create({
                                data: { name: name, userId: userId },
                            });
                        }))];
                case 3:
                    createdCategories = _b.sent();
                    categories_1 = __spreadArray(__spreadArray([], existingCategories, true), createdCategories, true);
                    _a = categories_1[0];
                    if (_a) return [3 /*break*/, 5];
                    return [4 /*yield*/, prisma.category.create({
                            data: { name: "General", userId: userId },
                        })];
                case 4:
                    _a = (_b.sent());
                    _b.label = 5;
                case 5:
                    fallbackCategory_1 = _a;
                    transactions = Array.from({ length: Math.max(1, count) }).map(function (_, index) {
                        var _a;
                        var isIncome = index % 8 === 0;
                        var category = categories_1.length ? pickRandom(categories_1) : fallbackCategory_1;
                        var value = isIncome ? randomBetween(500, 2500) : randomBetween(8, 180);
                        var description = isIncome
                            ? pickRandom(INCOME_DESCRIPTIONS)
                            : pickRandom(EXPENSE_DESCRIPTIONS);
                        return {
                            userId: userId,
                            amount: value,
                            description: description,
                            categoryId: (_a = category === null || category === void 0 ? void 0 : category.id) !== null && _a !== void 0 ? _a : null,
                            type: isIncome ? "income" : "expense",
                            source: "seed",
                            createdAt: randomDateWithinDays(30),
                        };
                    });
                    if (!transactions.length) return [3 /*break*/, 7];
                    return [4 /*yield*/, prisma.expense.createMany({
                            data: transactions,
                        })];
                case 6:
                    t = _b.sent();
                    console.log("Seeded ".concat(t.count, " transactions for user ").concat(userId, "."));
                    _b.label = 7;
                case 7: return [3 /*break*/, 11];
                case 8:
                    error_1 = _b.sent();
                    console.error(error_1);
                    throw error_1;
                case 9: return [4 /*yield*/, prisma.$disconnect()];
                case 10:
                    _b.sent();
                    return [7 /*endfinally*/];
                case 11: return [2 /*return*/];
            }
        });
    });
}
// if (process.argv[1]?.includes("expense.seed.ts")) {
//   const [, , targetUserId, total] = process.argv;
//   main(targetUserId, total ? Number(total) : 100).catch((error) => {
//     console.error(error);
//     process.exit(1);
//   });
// }
main("6a1b68026e7a1e2260af73ca", 1000);
