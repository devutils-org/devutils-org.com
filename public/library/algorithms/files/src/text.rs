//! Finding a word in a text.

/// border[i]: length of the longest proper prefix of word[..=i] that also ends it.
pub fn borders(word: &[u8]) -> Vec<usize> {
    let mut border = vec![0; word.len()];
    let mut k = 0;
    for i in 1..word.len() {
        while k > 0 && word[i] != word[k] { k = border[k - 1] }
        if word[i] == word[k] { k += 1 }
        border[i] = k;
    }
    border
}

/// Every position where the word starts, overlaps included (Knuth, Morris, Pratt).
pub fn kmp(text: &[u8], word: &[u8]) -> Vec<usize> {
    assert!(!word.is_empty());
    let (border, mut k, mut found) = (borders(word), 0, vec![]);
    for (i, c) in text.iter().enumerate() {
        // invariant: k is the longest prefix of the word that ends just before i
        while k > 0 && *c != word[k] { k = border[k - 1] }
        if *c == word[k] { k += 1 }
        if k == word.len() { found.push(i + 1 - k); k = border[k - 1] }
    }
    found
}

const P: u64 = (1 << 61) - 1;
fn mul(a: u64, b: u64) -> u64 { (a as u128 * b as u128 % P as u128) as u64 }

/// The same with a rolling hash (Rabin, Karp); `base` is drawn at random.
pub fn rabin_karp(text: &[u8], word: &[u8], base: u64) -> Vec<usize> {
    let m = word.len();
    if m == 0 || text.len() < m { return vec![] }
    let hash = |s: &[u8]| s.iter().fold(0, |h, c| (mul(h, base) + *c as u64) % P);
    let top = (1..m).fold(1, |p, _| mul(p, base)); // base^(m-1)
    let (target, mut h, mut found) = (hash(word), hash(&text[..m]), vec![]);
    for i in 0..=text.len() - m {
        // equal hashes only suggest a match: compare the bytes
        if h == target && &text[i..i + m] == word { found.push(i) }
        if i + m < text.len() {
            h = (h + P - mul(text[i] as u64, top)) % P;
            h = (mul(h, base) + text[i + m] as u64) % P;
        }
    }
    found
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn both_agree_with_the_naive_search() {
        assert_eq!(borders(b"abacabad"), [0, 0, 1, 0, 1, 2, 3, 0]);
        assert_eq!(kmp(b"aaaa", b"aa"), [0, 1, 2]);
        crate::check(1000, |r| {
            let text: Vec<u8> = (0..r.below(60)).map(|_| b'a' + r.below(2) as u8).collect();
            let word: Vec<u8> = (0..1 + r.below(5)).map(|_| b'a' + r.below(2) as u8).collect();
            let good: Vec<_> = (0..text.len()).filter(|&i| text[i..].starts_with(&word)).collect();
            assert_eq!(kmp(&text, &word), good);
            assert_eq!(rabin_karp(&text, &word, 256 + r.next() % (P - 256)), good);
        });
    }
}
