describe('jsdom HTML parsing', () => {
  it('does not throw on consecutive low surrogate code units', () => {
    expect(() => {
      document.body.innerHTML = `<p>${'\uDC00\uDC00'}</p>`;
    }).not.toThrow();
    expect(document.body.querySelector('p')).not.toBeNull();
  });
});
