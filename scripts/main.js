class Derivation {
    constructor(quantity, quality, state1, state2) {
        this.quantity = quantity,
        this.quality = quality,
        this.state1 = state1,
        this.state2 = state2,
        this.isFocused = false,
        this.mjx_cnt
    }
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
    cleanUp(){
        focusedDerivs.splice(focusedDerivs.indexOf(this), 1);
        derivs.splice(derivs.indexOf(this), 1);
        proofTree.removeChild(this.mjx_cnt);        
    }
}
let derivs = [];
let focusedDerivs = [];

const Rule1 = {
    name : "Rule1",
    latex: function(S){
        derivs.push(new Derivation("all", true, S, S));
        return `\\begin{prooftree}\\AxiomC{}\\UnaryInfC{$\\Pi^+(${S},${S})$}\\end{prooftree}`;
    }
}

const Barbara = {
    name : "Barbara",
/*  leftDeriv,          // These are only set when the rule is usable and deleted after the rule has been used
    rightDeriv, */
    latex: function(){
        let P = this.leftDeriv.state2;
        let S = this.rightDeriv.state1;
        leftLatex = this.leftDeriv.innerLatex();
        rightLatex = this.rightDeriv.innerLatex();
        derivs.push(new Derivation("all", true, S, P));
        return `\\begin{prooftree}${leftLatex}${rightLatex}\\RightLabel{Barbara}\\BinaryInfC{$\\Pi^+(${S},${P})$}\\end{prooftree}`;
    },
    viable: function(deriv1, deriv2){
        // set the leftDeriv and rightDeriv for the application of the rule and swap if necessary
        this.leftDeriv = deriv1;
        this.rightDeriv = deriv2;
        if (this.leftDeriv.state2 == this.rightDeriv.state1){
            let swap = this.leftDeriv;
            this.leftDeriv = this.rightDeriv;
            this.rightDeriv = swap;
        }

        // conditions for Barbara rule
        let leftDerivType = this.leftDeriv.quantity == "all" && this.rightDeriv.quality;
        let rightDerivType = this.leftDeriv.quantity == "all" && this.rightDeriv.quality;
        let condition = this.leftDeriv.state1 == this.rightDeriv.state2;

        return leftDerivType && rightDerivType && condition;
    },
    use: function(){
        this.leftDeriv.cleanUp();
        this.rightDeriv.cleanUp();
        return this.latex();
    },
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
    }
}


const premisses = document.getElementById("premisses");
const addPremiss = document.getElementById("addPremiss");

const proofTree = document.getElementById("proofTree");

const ruleBtn = document.getElementsByClassName("ruleBtn");

addPremiss.addEventListener("click", generateInput);
for (let i=0; i < ruleBtn.length; i++) {
    ruleBtn[i].addEventListener("click", generateProofTree);  
}


function generateInput(){
    let newPremiss = document.createElement("li");
    newPremiss.innerHTML = "<input><button id='Axiom' class='ruleBtn'>Use</button>";
    premisses.prepend(newPremiss);
    ruleBtn[0].addEventListener("click", generateProofTree);
}

function generateProofTree(){
    let tree;
    let rule = this.id;
    switch (rule){
        case "Axiom": {
            let axiom = this.previousSibling.value;
            let properties = axiom.split(" ");
            let quantity = properties[0];
            let quality = properties[3] != "not";
            let state1 = properties[1];
            let state2 = properties.at(-1);
            let latex = `\\begin{prooftree}\\AxiomC{$\\Pi^+(${state1},${state2})$}\\end{prooftree}`;
            derivs.push(new Derivation(quantity, quality, state1, state2));
            tree = latex;
            break;
        }
        case "Rule1": {
            rule = Rule1;
            let s = prompt("Variable: ");
            tree = rule.latex(s);
            break;
        }
        case "Barbara": {
            rule = Barbara;

            tree = rule.use();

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
    getDerivByTree(this).toggleFocus();
}

function getDerivByTree(tree){
    return derivs.find(deriv => deriv.mjx_cnt == tree);
}