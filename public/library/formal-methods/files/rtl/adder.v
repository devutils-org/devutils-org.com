// The same 8-bit adder twice: a plus sign, and full adders in a chain.
module gold(input [7:0] a, b, output [8:0] s);
  assign s = a + b;
endmodule
module gate(input [7:0] a, b, output [8:0] s);
  wire [8:0] c;
  assign c[0] = 0, s[8] = c[8];
  genvar i;
  generate for (i = 0; i < 8; i = i + 1) begin
    assign s[i] = a[i] ^ b[i] ^ c[i];
    assign c[i+1] = (a[i] & b[i]) | ((a[i] ^ b[i]) & c[i]);
  end endgenerate
endmodule
