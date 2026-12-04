class Derivation {
    constructor(quantity, quality, var1, var2, mjx_cnt) {
        this.quantity = quantity,
        this.quality = quality,
        this.var1 = var1,
        this.var2 = var2,
        this.isFocused = false,
        this.mjx_cnt = mjx_cnt
    }
    // removes \begin{prooftree} and \end{prooftree}, so bigger trees can be constructed
    innerLatex(){
        let data_latex = this.mjx_cnt.firstChild.getAttribute("data-latex");
        let beginProoftreeEnd = 17;
        let endProoftreeStart = data_latex.length - 15;
        let trimmed = data_latex.slice(beginProoftreeEnd, endProoftreeStart);

        return trimmed;
    }
    toggleFocus(){
        if (this.isFocused){
            this.unfocus();
        } else{
            this.focus();
        }
        Barbara.toggleDisable();
    }
    // makes border around focused derivations and handles how many can be focused
    focus(){
        if (focusedDerivs.length == 2) {
            focusedDerivs[0].unfocus();
        }
        this.mjx_cnt.style.border = "1px solid";
        focusedDerivs.push(this);
        this.isFocused = true;
    }
    unfocus(){
        this.mjx_cnt.style.border = "none";
        focusedDerivs.splice(focusedDerivs.indexOf(this), 1);
        this.isFocused = false;
    }
    // remove the derivation from the prooftree and all arrays
    cleanUp(){
        focusedDerivs.splice(focusedDerivs.indexOf(this), 1);
        derivs.splice(derivs.indexOf(this), 1);
        proofTree.removeChild(this.mjx_cnt);        
    }
}
let premisses = [];
let derivs = [];
let focusedDerivs = [];

const Rule1 = {
    name : "Rule1",
    latex: function(S){
        derivs.push(new Derivation("all", true, S, S));
        return `\\begin{prooftree}\\AxiomC{}\\UnaryInfC{$\\Pi^+(${S},${S})$}\\end{prooftree}`;
    }
}

// There could be a class BinaryRule for this object, make that when adding more binary rules
const Barbara = {
    name : "Barbara",

    // These are only set when the rule is usable and deleted after the rule has been used
    /*
    leftDeriv,
    rightDeriv,
    */

    // activate the button when there are appropriate derivations (selected)
    // this method is called when the prooftree changes or when focused derivations change
    toggleDisable: function(){
        let deriv1;
        let deriv2;
        // check if there are exactly 2 derivations
        if(derivs.length == 2){
            deriv1 = derivs[0];
            deriv2 = derivs[1];
        }
        // if there are more than 2 derivations, check if there are exactly 2 of them focused
        else if (focusedDerivs.length == 2){
            deriv1 = focusedDerivs[0];
            deriv2 = focusedDerivs[1];
        } else {
            document.getElementById(this.name).disabled = true;
            return;
        }
        
        // check if the chosen derivations are viable for this rule
        if (this.viable(deriv1, deriv2)){
            document.getElementById(this.name).disabled = false;
        } else{
            document.getElementById(this.name).disabled = true;
        }
    },

    // checks whether the rule is applicable and sets leftDeriv and rightDeriv
    viable: function(deriv1, deriv2){
        // set the leftDeriv and rightDeriv for the application of the rule and swap if necessary
        this.leftDeriv = deriv1;
        this.rightDeriv = deriv2;
        if (this.leftDeriv.var2 == this.rightDeriv.var1){
            let swap = this.leftDeriv;
            this.leftDeriv = this.rightDeriv;
            this.rightDeriv = swap;
        }

        // conditions for Barbara rule
        let leftDerivType = this.leftDeriv.quantity == "all" && this.rightDeriv.quality;
        let rightDerivType = this.leftDeriv.quantity == "all" && this.rightDeriv.quality;
        let condition = this.leftDeriv.var1 == this.rightDeriv.var2;

        return leftDerivType && rightDerivType && condition;
    },

    // construct the resulting tree and return its latex presentation
    latex: function(){
        let P = this.leftDeriv.var2;
        let S = this.rightDeriv.var1;
        leftLatex = this.leftDeriv.innerLatex();
        rightLatex = this.rightDeriv.innerLatex();
        derivs.push(new Derivation("all", true, S, P));
        return `\\begin{prooftree}${leftLatex}${rightLatex}\\RightLabel{Barbara}\\BinaryInfC{$\\Pi^+(${S},${P})$}\\end{prooftree}`;
    },

    // return the resulting tree when the derivation is used and remove the used derivations
    use: function(){
        this.leftDeriv.cleanUp();
        this.rightDeriv.cleanUp();
        return this.latex();
    }
}

/*
    Collect document elements and add event handlers
*/

const premissList = document.getElementById("premisses");
const addPremiss = document.getElementById("addPremiss");

const proofTree = document.getElementById("proofTree");

const ruleBtn = document.getElementsByClassName("ruleBtn");

addPremiss.addEventListener("click", generatePremiss);
for (let i=0; i < ruleBtn.length; i++) {
    ruleBtn[i].addEventListener("click", generateProofTree);  
}

/*
    Event Handlers
*/

// generate an input field and button for a new premiss
function generatePremiss(){
    let inputs = this.previousElementSibling;

    let quantity = inputs.querySelector("#premissQuantity").value;
    let quality = inputs.querySelector("#premissQuality").value;
    let var1 = inputs.querySelector("#var1").value;
    let var2 = inputs.querySelector("#var2").value;

    // if there is premiss where quantity, quality and both variables are the same, the premiss should not be added
    let isUnique = !(premisses.find(p => p.quantity == quantity && p.quality == quality && p.var1 == var1 && p.var2 == var2))

    if (!isUnique || (quantity == "some" || !quality)){
        return;
    }

    let latex = `\\begin{prooftree}\\AxiomC{$\\Pi^+(${var1},${var2})$}\\end{prooftree}`;
    let premiss = latex;

    let newPremiss = document.createElement("li");
    premiss = document.createTextNode(premiss);
    newPremiss.appendChild(premiss);
    newPremiss.insertAdjacentHTML("beforeend", "<button class=usePremiss>Use</button>");
    premissList.appendChild(newPremiss);
    MathJax.typeset();

    mjx_cnt = newPremiss.firstChild;
    premisses.push(new Derivation(quantity, quality, var1, var2, mjx_cnt))
    newPremiss.querySelector(".usePremiss").addEventListener("click", usePremiss);
}

function usePremiss(){
    let thisMJX = this.previousElementSibling;
    let premissCopy = Object.create(getSentenceByTree(premisses, thisMJX));
    premissCopy.mjx_cnt = thisMJX.cloneNode(true);

    derivs.push(premissCopy);
    proofTree.appendChild(premissCopy.mjx_cnt);
    premissCopy.mjx_cnt.addEventListener("click", toggleDerivFocus);

    Barbara.toggleDisable();
}

// generate the prooftree depending on the used rule
function generateProofTree(){
    let tree;
    let rule = this.id;
    switch (rule){
        case "Rule1": {
            rule = Rule1;
            let s = prompt("Variable: ");
            tree = rule.latex(s);
            break;
        }
        case "Barbara": {
            rule = Barbara;

            tree = rule.use();

            // after rule has been used, delete leftDeriv and rightDeriv attributes
            delete rule.leftDeriv;
            delete rule.rightDeriv;
            break;
        }
    }

    if (tree) {
        tree = document.createTextNode(tree);
        proofTree.appendChild(tree);        
        MathJax.typeset();
        
        let newTree = proofTree.lastChild;
        derivs.at(-1).mjx_cnt = newTree;
        newTree.addEventListener("click", toggleDerivFocus);

        Barbara.toggleDisable();
    }
}

function toggleDerivFocus(){
    getSentenceByTree(derivs, this).toggleFocus();
}

// for a selected tree, find the derivation it is part of
function getSentenceByTree(sentences, tree){
    return sentences.find(sentence => sentence.mjx_cnt == tree);
}