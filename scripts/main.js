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
    latex: function(leftDeriv, rightDeriv, P, S){
        derivs.push(new Derivation("all", true, S, P));
        return `\\begin{prooftree}${leftDeriv}${rightDeriv}\\RightLabel{Barbara}\\BinaryInfC{$\\Pi^+(${S},${P})$}\\end{prooftree}`;
    },
    viable: function(leftDeriv, rightDeriv){
        let deriv1Type = leftDeriv.quantity == "all" && leftDeriv.quality;
        let deriv2Type = rightDeriv.quantity == "all" && rightDeriv.quality;
        let barbara = (leftDeriv.state1 == rightDeriv.state2);
        return deriv1Type && deriv2Type && barbara;
    },
    use: function(deriv1, deriv2){
        let leftDeriv = deriv1;
        let rightDeriv = deriv2;
        if (leftDeriv.state2 == rightDeriv.state1){
            let swap = leftDeriv;
            leftDeriv = rightDeriv;
            rightDeriv = swap;
        }
        if(this.viable(leftDeriv, rightDeriv)){
            leftDeriv.cleanUp();
            rightDeriv.cleanUp();
            return this.latex(leftDeriv.innerLatex(), rightDeriv.innerLatex(), leftDeriv.state2, rightDeriv.state1);
        }
        return "";
    },
    toggleDisable: function(){
        let deriv1;
        let deriv2;
        if(focusedDerivs.length == 2){
            deriv1 = focusedDerivs[0];
            deriv2 = focusedDerivs[1];
        } else if (derivs.length == 2){
            deriv1 = derivs[0];
            deriv2 = derivs[1];
        } else {
            document.getElementById(this.name).disabled = true;
            return;
        }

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
    let tree = "";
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

            let deriv1 = focusedDerivs[0];
            let deriv2 = focusedDerivs[1];
            if (derivs.length == 2){
                deriv1 = derivs[0];
                deriv2 = derivs[1];
            }

            tree = rule.use(deriv1, deriv2);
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