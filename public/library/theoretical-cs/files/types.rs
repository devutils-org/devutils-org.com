// The simply typed lambda calculus with booleans: a type checker, one-step evaluation,
// and a check of the two safety theorems on every small closed program.
// rustc --edition 2021 -O types.rs && ./types      Tests: rustc --edition 2021 -O --test types.rs -o types-test && ./types-test

#[derive(Clone, PartialEq, Debug)]
enum Ty { Bool, Fun(Box<Ty>, Box<Ty>) }

// Var(i) is the parameter of the i-th function around it, counted from the inside
#[derive(Clone, PartialEq, Debug)]
enum Term { True, False, If(Box<Term>, Box<Term>, Box<Term>), Var(usize), Lam(Ty, Box<Term>), App(Box<Term>, Box<Term>) }
use Term::*;

fn type_of(ctx: &mut Vec<Ty>, t: &Term) -> Option<Ty> {
    match t {
        True | False => Some(Ty::Bool),
        If(c, a, b) => {
            if type_of(ctx, c)? != Ty::Bool { return None }
            let ty = type_of(ctx, a)?;
            (type_of(ctx, b)? == ty).then_some(ty)
        }
        Var(i) => ctx.iter().rev().nth(*i).cloned(),
        Lam(arg, body) => {
            ctx.push(arg.clone());
            let res = type_of(ctx, body);
            ctx.pop();
            Some(Ty::Fun(arg.clone().into(), res?.into()))
        }
        App(f, x) => match type_of(ctx, f)? {
            Ty::Fun(arg, res) if type_of(ctx, x)? == *arg => Some(*res),
            _ => None,
        },
    }
}

fn is_value(t: &Term) -> bool { matches!(t, True | False | Lam(..)) }

// v is closed: it is only substituted once the program around it has been closed
fn subst(t: &Term, depth: usize, v: &Term) -> Term {
    match t {
        Var(i) if *i == depth => v.clone(),
        If(c, a, b) => If(subst(c, depth, v).into(), subst(a, depth, v).into(), subst(b, depth, v).into()),
        Lam(ty, body) => Lam(ty.clone(), subst(body, depth + 1, v).into()),
        App(f, x) => App(subst(f, depth, v).into(), subst(x, depth, v).into()),
        _ => t.clone(),
    }
}

fn step(t: &Term) -> Option<Term> {
    match t {
        If(c, a, b) => match **c {
            True => Some((**a).clone()),
            False => Some((**b).clone()),
            _ => Some(If(step(c)?.into(), a.clone(), b.clone())),
        },
        App(f, x) if !is_value(f) => Some(App(step(f)?.into(), x.clone())),
        App(f, x) if !is_value(x) => Some(App(f.clone(), step(x)?.into())),
        App(f, x) => match &**f { Lam(_, body) => Some(subst(body, 0, x)), _ => None },
        _ => None,
    }
}

// every term of exactly `size` nodes with at most `depth` parameters in scope
fn terms(size: usize, depth: usize) -> Vec<Term> {
    let mut out = Vec::new();
    if size == 0 { return out }
    if size == 1 { out.extend([True, False]); out.extend((0..depth).map(Var)); return out }
    let tys = [Ty::Bool, Ty::Fun(Ty::Bool.into(), Ty::Bool.into())];
    for body in terms(size - 1, depth + 1) { for ty in &tys { out.push(Lam(ty.clone(), body.clone().into())); } }
    for a in 1..size - 1 {
        let right = terms(size - 1 - a, depth);
        for f in terms(a, depth) { for x in &right { out.push(App(f.clone().into(), x.clone().into())); } }
    }
    for a in 1..size - 1 { for b in 1..(size - 1).saturating_sub(a) {
        let (bs, cs) = (terms(b, depth), terms(size - 1 - a - b, depth));
        for c in terms(a, depth) { for x in &bs { for y in &cs { out.push(If(c.clone().into(), x.clone().into(), y.clone().into())); } } }
    } }
    out
}

// (closed programs, well typed, stuck although refused by the checker)
fn check(max: usize) -> (usize, usize, usize) {
    let (mut all, mut typed, mut stuck) = (0, 0, 0);
    for size in 1..=max { for t in terms(size, 0) {
        all += 1;
        match type_of(&mut vec![], &t) {
            Some(ty) => {
                typed += 1;
                let next = step(&t);
                assert!(is_value(&t) || next.is_some(), "progress fails on {t:?}");
                if let Some(u) = next { assert_eq!(type_of(&mut vec![], &u), Some(ty), "preservation fails on {t:?}"); }
            }
            None => stuck += (!is_value(&t) && step(&t).is_none()) as usize,
        }
    } }
    (all, typed, stuck)
}

fn main() {
    let not = Lam(Ty::Bool, If(Var(0).into(), False.into(), True.into()).into());
    println!("not : {:?}", type_of(&mut vec![], &not));
    println!("not true -> {:?}", step(&App(not.clone().into(), True.into())));
    println!("true applied to false : {:?}", type_of(&mut vec![], &App(True.into(), False.into())));
    let (all, typed, stuck) = check(6);
    println!("closed terms up to 6 nodes: {all}; well typed: {typed}, all safe; refused and stuck at once: {stuck}");
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn progress_and_preservation_hold_on_every_small_program() { let (_, typed, stuck) = check(6); assert!(typed > 100 && stuck > 100); }
    #[test]
    fn a_program_that_never_goes_wrong_can_still_be_refused() {
        let t = If(True.into(), True.into(), Lam(Ty::Bool, Var(0).into()).into());
        assert_eq!(type_of(&mut vec![], &t), None);
        assert_eq!(step(&t), Some(True));
    }
}
