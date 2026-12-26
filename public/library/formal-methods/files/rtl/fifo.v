// A bounded queue in hardware, and what must stay true of it. `BUG` lets a push
// through when the queue is full.
module fifo #(parameter DEPTH = 4, W = 8) (
  input clk, input rst, input push, input pop, input [W-1:0] din,
  output [W-1:0] dout, output full, output empty);
  reg [W-1:0] mem [0:DEPTH-1];
  reg [1:0] head = 0, tail = 0;
  reg [2:0] count = 0;
  assign full = count == DEPTH, empty = count == 0, dout = mem[head];
`ifdef BUG
  wire do_push = push;
`else
  wire do_push = push && !full;
`endif
  wire do_pop = pop && !empty;
  always @(posedge clk)
    if (rst) begin head <= 0; tail <= 0; count <= 0; end
    else begin
      if (do_push) begin mem[tail] <= din; tail <= tail + 1; end
      if (do_pop) head <= head + 1;
      count <= count + do_push - do_pop;
    end
`ifdef FORMAL
  always @(*) begin
    assert (count <= DEPTH);
    assert (count[1:0] == tail - head);
  end
`endif
endmodule
